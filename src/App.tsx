import React, { useState, useEffect, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';
import * as XLSX from 'xlsx';
import { 
  Heart, 
  Users, 
  Phone, 
  DollarSign, 
  UserPlus, 
  Plus, 
  CheckCircle, 
  Trash2, 
  Download, 
  Search, 
  Sparkles, 
  Lock, 
  Database, 
  LogOut, 
  QrCode, 
  Filter, 
  Check, 
  Clock, 
  Settings, 
  X, 
  UserCheck,
  BarChart2,
  PieChart,
  TrendingUp
} from 'lucide-react';
import { Wedding, Guest, Admin, RelationType } from './types';

// Default Demo Data in Khmer for instant premium feel
const DEFAULT_WEDDINGS: Wedding[] = [
  {
    id: 'w-demo-1',
    title: 'មង្គលការ បុត្រា & សុជាតា',
    host_username: 'botra_sochyata',
    host_password: 'wedding2026',
    khqr_img_url: 'https://i.ibb.co/ykYmsn3/khqr-mock.png',
    created_at: new Date().toISOString()
  },
  {
    id: 'w-demo-2',
    title: 'មង្គលការ វឌ្ឍនៈ & ទេវី',
    host_username: 'vattanak_tevy',
    host_password: 'love2026',
    khqr_img_url: 'https://i.ibb.co/ykYmsn3/khqr-mock.png',
    created_at: new Date().toISOString()
  }
];

const DEFAULT_GUESTS: Guest[] = [
  {
    id: 'g-1',
    wedding_id: 'w-demo-1',
    name: 'ម៉ៅ សុភ័ក្ត្រ',
    phone: '012345678',
    companions: 1,
    relation_type: 'ខាងកូនកំលោះ',
    amount: 50,
    note: 'ជ័យជោគជ័យ សិរីសួស្តី គូស្វាមីថ្មី! សូមឲ្យអ្នកទាំងពីរស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង។',
    status: 'approved',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'g-2',
    wedding_id: 'w-demo-1',
    name: 'ជា ស៊ីណាត',
    phone: '098765432',
    companions: 2,
    relation_type: 'ខាងកូនក្រមុំ',
    amount: 100,
    note: 'រីករាយថ្ងៃមង្គលការ! សូមឲ្យមានសុភមង្គលជារៀងរហូត បង្កើតបុត្រាបុត្រីឆាប់ៗ។',
    status: 'approved',
    created_at: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'g-3',
    wedding_id: 'w-demo-1',
    name: 'លឹម ហេង',
    phone: '011223344',
    companions: 3,
    relation_type: 'មិត្តភក្តិ',
    amount: 120,
    note: 'ហេងហេង ក្នុងថ្ងៃមង្គលការសម្លាញ់ប្រុស! រាយការណ៍ខ្លួនមកផងកុំភ្លេចផឹកទឹកដោះគោ។',
    status: 'approved',
    created_at: new Date(Date.now() - 3600000 * 3).toISOString()
  },
  {
    id: 'g-4',
    wedding_id: 'w-demo-1',
    name: 'អ៊ុំ សុខា',
    phone: '077889900',
    companions: 0,
    relation_type: 'ផ្សេងៗ',
    amount: 30,
    note: 'សិរីសួស្តី ជោគជ័យ វិបុលសុខគ្រប់ប្រការ!',
    status: 'pending',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString()
  },
  {
    id: 'g-5',
    wedding_id: 'w-demo-1',
    name: 'ពៅ ចំរើន',
    phone: '015243546',
    companions: 1,
    relation_type: 'ខាងកូនកំលោះ',
    amount: 40,
    note: 'សូមជូនពរមានសុភមង្គល និងសុខភាពល្អក្នុងជីវិតអាពាហ៍ពិពាហ៍ថ្មីនេះ!',
    status: 'pending',
    created_at: new Date(Date.now() - 3600000 * 1).toISOString()
  }
];

export default function App() {
  // App routing
  const [currentView, setCurrentView] = useState<'guest' | 'admin' | 'host'>('guest');
  
  // Database configuration and connection state
  const [supabaseUrl, setSupabaseUrl] = useState(() => {
    return (window as any).env?.SUPABASE_URL || (import.meta as any).env?.VITE_SUPABASE_URL || localStorage.getItem('wedding_supabase_url') || '';
  });
  const [supabaseAnonKey, setSupabaseAnonKey] = useState(() => {
    return (window as any).env?.SUPABASE_ANON_KEY || (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || localStorage.getItem('wedding_supabase_anon_key') || '';
  });
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);
  const [useRealSupabase, setUseRealSupabase] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Core Data Lists
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [selectedWeddingId, setSelectedWeddingId] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Authentication State
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminUsername, setAdminUsername] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminLoginError, setAdminLoginError] = useState('');

  const [activeHostWedding, setActiveHostWedding] = useState<Wedding | null>(null);
  const [hostUsername, setHostUsername] = useState('');
  const [hostPassword, setHostPassword] = useState('');
  const [hostLoginError, setHostLoginError] = useState('');

  // Guest Register Form Values
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCompanions, setRegCompanions] = useState(0);
  const [regRelation, setRegRelation] = useState<string>('ខាងកូនកំលោះ');
  const [regAmount, setRegAmount] = useState<string>('');
  const [regNote, setRegNote] = useState('');
  const [registrationSubmitted, setRegistrationSubmitted] = useState(false);
  const [submittedGuestInfo, setSubmittedGuestInfo] = useState<Guest | null>(null);

  // Admin Manual Add Guest
  const [manualName, setManualName] = useState('');
  const [manualPhone, setManualPhone] = useState('');
  const [manualCompanions, setManualCompanions] = useState(0);
  const [manualRelation, setManualRelation] = useState<string>('ខាងកូនកំលោះ');
  const [manualAmount, setManualAmount] = useState<string>('');
  const [manualNote, setManualNote] = useState('');
  const [showManualAddModal, setShowManualAddModal] = useState(false);

  // Admin Create Wedding Modal
  const [newWeddingTitle, setNewWeddingTitle] = useState('');
  const [newWeddingHostUser, setNewWeddingHostUser] = useState('');
  const [newWeddingHostPass, setNewWeddingHostPass] = useState('');
  const [newWeddingKhqr, setNewWeddingKhqr] = useState('');
  const [showCreateWeddingModal, setShowCreateWeddingModal] = useState(false);

  // Search & Filters
  const [adminSearch, setAdminSearch] = useState('');
  const [adminRelationFilter, setAdminRelationFilter] = useState('all');
  const [adminStatusFilter, setAdminStatusFilter] = useState('all');

  const [hostSearch, setHostSearch] = useState('');
  const [hostRelationFilter, setHostRelationFilter] = useState('all');

  // Supabase Client instance
  const supabaseClient = useMemo(() => {
    if (supabaseUrl && supabaseAnonKey && useRealSupabase) {
      try {
        return createClient(supabaseUrl, supabaseAnonKey);
      } catch (err) {
        console.error('Failed to initialize Supabase client:', err);
        return null;
      }
    }
    return null;
  }, [supabaseUrl, supabaseAnonKey, useRealSupabase]);

  // Handle Demo Mode Storage Initialization
  useEffect(() => {
    if (!localStorage.getItem('wedding_mock_weddings')) {
      localStorage.setItem('wedding_mock_weddings', JSON.stringify(DEFAULT_WEDDINGS));
    }
    if (!localStorage.getItem('wedding_mock_guests')) {
      localStorage.setItem('wedding_mock_guests', JSON.stringify(DEFAULT_GUESTS));
    }
  }, []);

  // Sync databases dynamically
  const fetchAllData = async () => {
    setLoading(true);
    
    // Check if we can and should use real Supabase
    if (useRealSupabase && supabaseClient) {
      try {
        // Fetch Weddings
        const { data: fetchWed, error: wedErr } = await supabaseClient
          .from('weddings')
          .select('*')
          .order('created_at', { ascending: false });

        if (wedErr) throw wedErr;
        
        // Fetch Guests: លក្ខខណ្ឌទាញទិន្នន័យលើសពី១០០០ជួរ តាមរយៈ Chunks/Pagination (Supabase Free Tier limits to 1000 rows per query)
        let allGuests: any[] = [];
        let page = 0;
        const pageSize = 1000;
        let hasMore = true;
        const maxPages = 20; // គាំទ្រដល់ទៅ ២០,០០០ ជួរ (Up to 20,000 guests)
        
        while (hasMore && page < maxPages) {
          const { data: chunk, error: gstErr } = await supabaseClient
            .from('guests')
            .select('*')
            .order('created_at', { ascending: false })
            .range(page * pageSize, (page + 1) * pageSize - 1);

          if (gstErr) throw gstErr;

          if (!chunk || chunk.length === 0) {
            hasMore = false;
          } else {
            allGuests = [...allGuests, ...chunk];
            if (chunk.length < pageSize) {
              hasMore = false;
            } else {
              page++;
            }
          }
        }

        setWeddings(fetchWed || []);
        setGuests(allGuests);
        setIsSupabaseConnected(true);
        
        if (fetchWed && fetchWed.length > 0) {
          const exists = fetchWed.some(w => w.id === selectedWeddingId);
          if (!exists) {
            setSelectedWeddingId(fetchWed[0].id);
          }
        }
      } catch (err) {
        console.error('Error fetching from Supabase, reverting to Demo Mode:', err);
        setIsSupabaseConnected(false);
        setUseRealSupabase(false);
        // Fallback to Demo loading
        loadDemoLocalData();
      } finally {
        setLoading(false);
      }
    } else {
      // Load from LocalStorage
      loadDemoLocalData();
      setLoading(false);
    }
  };

  const loadDemoLocalData = () => {
    const rawWeddings = localStorage.getItem('wedding_mock_weddings');
    const rawGuests = localStorage.getItem('wedding_mock_guests');
    
    const wedList: Wedding[] = rawWeddings ? JSON.parse(rawWeddings) : DEFAULT_WEDDINGS;
    const gstList: Guest[] = rawGuests ? JSON.parse(rawGuests) : DEFAULT_GUESTS;
    
    setWeddings(wedList);
    setGuests(gstList);
    
    if (wedList.length > 0) {
      const exists = wedList.some(w => w.id === selectedWeddingId);
      if (!exists) {
        setSelectedWeddingId(wedList[0].id);
      }
    }
  };

  // Attempt to auto-connect to Supabase if config is complete
  useEffect(() => {
    if (supabaseUrl && supabaseAnonKey) {
      setUseRealSupabase(true);
    } else {
      setUseRealSupabase(false);
    }
  }, [supabaseUrl, supabaseAnonKey]);

  useEffect(() => {
    fetchAllData();
  }, [useRealSupabase, supabaseClient]);

  // Active Wedding Object
  const activeWedding = useMemo(() => {
    return weddings.find(w => w.id === selectedWeddingId) || weddings[0] || null;
  }, [weddings, selectedWeddingId]);

  // Guest registration handler (Public View)
  const handleRegisterGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeWedding) return;
    if (!regName.trim() || !regPhone.trim()) {
      alert('សូមបំពេញឈ្មោះ និងលេខទូរស័ព្ទរបស់លោកអ្នក!');
      return;
    }

    const newGuest: Omit<Guest, 'id'> = {
      wedding_id: activeWedding.id,
      name: regName.trim(),
      phone: regPhone.trim(),
      companions: Number(regCompanions) || 0,
      relation_type: regRelation,
      amount: Number(regAmount) || 0,
      note: regNote.trim(),
      status: 'pending' // default "pending"
    };

    setLoading(true);

    if (useRealSupabase && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('guests')
          .insert([newGuest])
          .select();

        if (error) throw error;
        
        if (data && data[0]) {
          setSubmittedGuestInfo(data[0]);
        } else {
          setSubmittedGuestInfo({ ...newGuest, id: 'temp-id' } as Guest);
        }
        setRegistrationSubmitted(true);
        fetchAllData();
      } catch (err: any) {
        alert('មានបញ្ហាក្នុងការចុះឈ្មោះ៖ ' + err.message);
      } finally {
        setLoading(false);
      }
    } else {
      // LocalStorage flow
      const currentLocalGuests = JSON.parse(localStorage.getItem('wedding_mock_guests') || '[]');
      const localGuestRecord: Guest = {
        ...newGuest,
        id: 'g-local-' + Date.now(),
        created_at: new Date().toISOString()
      };
      currentLocalGuests.unshift(localGuestRecord);
      localStorage.setItem('wedding_mock_guests', JSON.stringify(currentLocalGuests));
      
      setSubmittedGuestInfo(localGuestRecord);
      setRegistrationSubmitted(true);
      fetchAllData();
      setLoading(false);
    }
  };

  // Reset guest registration view
  const restartRegistration = () => {
    setRegName('');
    setRegPhone('');
    setRegCompanions(0);
    setRegRelation('ខាងកូនកំលោះ');
    setRegAmount('');
    setRegNote('');
    setRegistrationSubmitted(false);
    setSubmittedGuestInfo(null);
  };

  // Admin login flow
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoginError('');

    if (useRealSupabase && supabaseClient) {
      try {
        const { data, error } = await supabaseClient
          .from('admins')
          .select('*')
          .eq('username', adminUsername)
          .eq('password', adminPassword)
          .single();

        if (error || !data) {
          setAdminLoginError('ឈ្មោះគណនី ឬលេខកូដសម្ងាត់មិនត្រឹមត្រូវឡើយ!');
        } else {
          setIsAdminLoggedIn(true);
        }
      } catch (err) {
        setAdminLoginError('ឈ្មោះគណនី ឬលេខកូដសម្ងាត់មិនត្រឹមត្រូវឡើយ!');
      }
    } else {
      // Local storage admin credentials
      if (adminUsername === 'admin123' && adminPassword === 'password123') {
        setIsAdminLoggedIn(true);
      } else {
        setAdminLoginError('ឈ្មោះគណនី ឬលេខកូដសម្ងាត់មិនត្រឹមត្រូវឡើយ! (សូមសាកល្បង admin123 / password123)');
      }
    }
  };

  // Host login flow
  const handleHostLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setHostLoginError('');

    const targetWedding = weddings.find(
      w => w.host_username.toLowerCase() === hostUsername.toLowerCase() && 
           w.host_password === hostPassword
    );

    if (targetWedding) {
      setActiveHostWedding(targetWedding);
      setSelectedWeddingId(targetWedding.id);
    } else {
      setHostLoginError('ឈ្មោះគណនី ឬលេខកូដសម្ងាត់សម្រាប់គូស្វាមីភរិយាមិនត្រឹមត្រូវទេ!');
    }
  };

  // Create new wedding event (Admin View)
  const handleCreateWedding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeddingTitle.trim() || !newWeddingHostUser.trim() || !newWeddingHostPass.trim()) {
      alert('សូមបំពេញព័ត៌មានចាំបាច់អោយបានគ្រប់គ្រាន់!');
      return;
    }

    const newWed: Omit<Wedding, 'id'> = {
      title: newWeddingTitle.trim(),
      host_username: newWeddingHostUser.trim().toLowerCase(),
      host_password: newWeddingHostPass,
      khqr_img_url: newWeddingKhqr.trim() || 'https://i.ibb.co/ykYmsn3/khqr-mock.png'
    };

    setLoading(true);

    if (useRealSupabase && supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('weddings')
          .insert([newWed]);

        if (error) throw error;
        
        setShowCreateWeddingModal(false);
        resetWeddingCreationForm();
        fetchAllData();
      } catch (err: any) {
        alert('កំហុស៖ ' + err.message);
      } finally {
        setLoading(false);
      }
    } else {
      // Local Database
      const localWeds = JSON.parse(localStorage.getItem('wedding_mock_weddings') || '[]');
      const freshWed: Wedding = {
        ...newWed,
        id: 'w-local-' + Date.now(),
        created_at: new Date().toISOString()
      };
      localWeds.unshift(freshWed);
      localStorage.setItem('wedding_mock_weddings', JSON.stringify(localWeds));
      
      setShowCreateWeddingModal(false);
      resetWeddingCreationForm();
      fetchAllData();
      setLoading(false);
    }
  };

  const resetWeddingCreationForm = () => {
    setNewWeddingTitle('');
    setNewWeddingHostUser('');
    setNewWeddingHostPass('');
    setNewWeddingKhqr('');
  };

  // Approve Guest Registration
  const handleApproveGuest = async (guestId: string) => {
    if (useRealSupabase && supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('guests')
          .update({ status: 'approved' })
          .eq('id', guestId);

        if (error) throw error;
        fetchAllData();
      } catch (err: any) {
        alert('ការអនុម័តបរាជ័យ៖ ' + err.message);
      }
    } else {
      // Local
      const localGuests: Guest[] = JSON.parse(localStorage.getItem('wedding_mock_guests') || '[]');
      const updated = localGuests.map(g => g.id === guestId ? { ...g, status: 'approved' as const } : g);
      localStorage.setItem('wedding_mock_guests', JSON.stringify(updated));
      fetchAllData();
    }
  };

  // Delete/Reject Guest
  const handleDeleteGuest = async (guestId: string) => {
    if (!confirm('តើអ្នកពិតជាចង់លុបឈ្មោះភ្ញៀវនេះមែនទេ?')) return;

    if (useRealSupabase && supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('guests')
          .delete()
          .eq('id', guestId);

        if (error) throw error;
        fetchAllData();
      } catch (err: any) {
        alert('ការលុបភ្ញៀវបរាជ័យ៖ ' + err.message);
      }
    } else {
      // Local
      const localGuests: Guest[] = JSON.parse(localStorage.getItem('wedding_mock_guests') || '[]');
      const filtered = localGuests.filter(g => g.id !== guestId);
      localStorage.setItem('wedding_mock_guests', JSON.stringify(filtered));
      fetchAllData();
    }
  };

  // Admin Manual Add Guest Submission
  const handleManualAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWeddingId) {
      alert('សូមជ្រើសរើសពិធីមង្គលការជាមុនសិន!');
      return;
    }
    if (!manualName.trim() || !manualPhone.trim()) {
      alert('សូមបំពេញឈ្មោះ និងលេខទូរស័ព្ទភ្ញៀវ!');
      return;
    }

    const newGuest: Omit<Guest, 'id'> = {
      wedding_id: selectedWeddingId,
      name: manualName.trim(),
      phone: manualPhone.trim(),
      companions: Number(manualCompanions) || 0,
      relation_type: manualRelation,
      amount: Number(manualAmount) || 0,
      note: manualNote.trim(),
      status: 'approved' // Manually added by admin gets automatic approved state
    };

    setLoading(true);

    if (useRealSupabase && supabaseClient) {
      try {
        const { error } = await supabaseClient
          .from('guests')
          .insert([newGuest]);

        if (error) throw error;
        
        setShowManualAddModal(false);
        resetManualAddForm();
        fetchAllData();
      } catch (err: any) {
        alert('ការបន្ថែមបរាជ័យ៖ ' + err.message);
      } finally {
        setLoading(false);
      }
    } else {
      const localGuests = JSON.parse(localStorage.getItem('wedding_mock_guests') || '[]');
      const freshGuestRecord: Guest = {
        ...newGuest,
        id: 'g-local-' + Date.now(),
        created_at: new Date().toISOString()
      };
      localGuests.unshift(freshGuestRecord);
      localStorage.setItem('wedding_mock_guests', JSON.stringify(localGuests));
      
      setShowManualAddModal(false);
      resetManualAddForm();
      fetchAllData();
      setLoading(false);
    }
  };

  const resetManualAddForm = () => {
    setManualName('');
    setManualPhone('');
    setManualCompanions(0);
    setManualRelation('ខាងកូនកំលោះ');
    setManualAmount('');
    setManualNote('');
  };

  // Configure custom Supabase settings dynamically from screen
  const saveCustomSettings = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem('wedding_supabase_url', supabaseUrl.trim());
    localStorage.setItem('wedding_supabase_anon_key', supabaseAnonKey.trim());
    if (supabaseUrl.trim() && supabaseAnonKey.trim()) {
      setUseRealSupabase(true);
    } else {
      setUseRealSupabase(false);
    }
    setShowSettings(false);
    alert('ការកំណត់ត្រូវបានរក្សាទុក! កំពុងសាកល្បងការភ្ជាប់ឡើងវិញ...');
  };

  const clearCustomSettings = () => {
    localStorage.removeItem('wedding_supabase_url');
    localStorage.removeItem('wedding_supabase_anon_key');
    setSupabaseUrl('');
    setSupabaseAnonKey('');
    setUseRealSupabase(false);
    setIsSupabaseConnected(false);
    setShowSettings(false);
    alert('បានសម្អាត និងប្តូរទៅរបៀបសាកល្បង Local Mode។');
  };

  // Filters for Admin Guest Table
  const filteredAdminGuests = useMemo(() => {
    const targetWeddingId = selectedWeddingId || activeWedding?.id || (weddings[0]?.id || '');
    return guests.filter(g => {
      // Must belong to the currently selected wedding id in admin views
      if (g.wedding_id !== targetWeddingId) return false;
      
      // Match query
      const matchSearch = g.name.toLowerCase().includes(adminSearch.toLowerCase()) || 
                          g.phone.includes(adminSearch);
      
      // Match relation
      const matchRelation = adminRelationFilter === 'all' || g.relation_type === adminRelationFilter;
      
      // Match status
      const matchStatus = adminStatusFilter === 'all' || g.status === adminStatusFilter;
      
      return matchSearch && matchRelation && matchStatus;
    });
  }, [guests, selectedWeddingId, activeWedding, weddings, adminSearch, adminRelationFilter, adminStatusFilter]);

  // Filters for Host view guest list
  const filteredHostGuests = useMemo(() => {
    if (!activeHostWedding) return [];
    return guests.filter(g => {
      // Must belong to host's wedding
      if (g.wedding_id !== activeHostWedding.id) return false;

      // Filter by search query
      const matchSearch = g.name.toLowerCase().includes(hostSearch.toLowerCase()) || 
                          g.phone.includes(hostSearch);

      // Filter by relation
      const matchRelation = hostRelationFilter === 'all' || g.relation_type === hostRelationFilter;

      return matchSearch && matchRelation;
    });
  }, [guests, activeHostWedding, hostSearch, hostRelationFilter]);

  // Statistics Calculation for Host (Bridal Pair) View 
  const hostStats = useMemo(() => {
    if (!activeHostWedding) return { groupsCount: 0, totalAttendees: 0, totalGiftAmount: 0 };
    
    // Get all approved guests representing actual attendance
    const weddingGuests = guests.filter(g => g.wedding_id === activeHostWedding.id);
    const approvedGuests = weddingGuests.filter(g => g.status === 'approved');

    const groupsCount = weddingGuests.length; // counts both pending and approved to see overall registrations
    
    // Total attendees count = Main registered guests (approved) + their respective companion counts
    const totalAttendees = approvedGuests.reduce((sum, g) => sum + 1 + (g.companions || 0), 0);
    
    // Total gift money received in USD ($)
    const totalGiftAmount = approvedGuests.reduce((sum, g) => sum + Number(g.amount || 0), 0);

    return {
      groupsCount,
      totalAttendees,
      totalGiftAmount
    };
  }, [guests, activeHostWedding]);

  // Export List to Excel using SheetJS (XLSX)
  const exportToExcel = () => {
    if (!activeHostWedding) return;
    
    const weddingGuests = guests.filter(g => g.wedding_id === activeHostWedding.id);
    
    // Map with beautiful Khmer column headers
    const dataToExport = weddingGuests.map((g, index) => ({
      'ល.រ': index + 1,
      'ឈ្មោះភ្ញៀវ': g.name,
      'លេខទូរស័ព្ទ': g.phone,
      'ចំនួនអ្នករួមដំណើរ': g.companions,
      'ប្រភេទទំនាក់ទំនង': g.relation_type,
      'ប្រាក់ចងដៃ (USD)': `$${g.amount.toFixed(2)}`,
      'កំណត់សម្គាល់/ពរជ័យ': g.note || '',
      'ស្ថានភាព': g.status === 'approved' ? 'បានអនុម័ត' : 'រង់ចាំការពិនិត្យ',
      'ថ្ងៃចុះឈ្មោះ': g.created_at ? new Date(g.created_at).toLocaleDateString('kh-KH') : ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'បញ្ជីភ្ញៀវមង្គលការ');
    
    worksheet['!cols'] = [
      { wch: 6 },  // No
      { wch: 22 }, // Name
      { wch: 15 }, // Phone
      { wch: 15 }, // Companions
      { wch: 18 }, // Relation
      { wch: 14 }, // Amount
      { wch: 35 }, // Blessing notes
      { wch: 15 }, // Status
      { wch: 15 }  // Date
    ];

    const fileName = `បញ្ជីភ្ញៀវ_${activeHostWedding.title.replace(/\s+/g, '_')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  // Dynamics statistics for the selected admin wedding
  const adminStats = useMemo(() => {
    const targetWeddingId = selectedWeddingId || activeWedding?.id || (weddings[0]?.id || '');
    const weddingGuests = guests.filter(g => g.wedding_id === targetWeddingId);
    
    // Categorize by relation
    const groomGuests = weddingGuests.filter(g => g.relation_type === 'ខាងកូនកំលោះ');
    const brideGuests = weddingGuests.filter(g => g.relation_type === 'ខាងកូនក្រមុំ');
    const friendGuests = weddingGuests.filter(g => g.relation_type === 'មិត្តភក្តិ');
    const otherGuests = weddingGuests.filter(g => g.relation_type === 'ផ្សេងៗ');
    
    // Headcounts (main guest + companionship)
    const totalGroomAttendees = groomGuests.reduce((sum, g) => sum + 1 + (g.companions || 0), 0);
    const totalBrideAttendees = brideGuests.reduce((sum, g) => sum + 1 + (g.companions || 0), 0);
    const totalFriendAttendees = friendGuests.reduce((sum, g) => sum + 1 + (g.companions || 0), 0);
    const totalOtherAttendees = otherGuests.reduce((sum, g) => sum + 1 + (g.companions || 0), 0);
    
    const totalHeadcount = totalGroomAttendees + totalBrideAttendees + totalFriendAttendees + totalOtherAttendees;
    
    // Gifts money
    const groomGifts = groomGuests.reduce((sum, g) => sum + Number(g.amount || 0), 0);
    const brideGifts = brideGuests.reduce((sum, g) => sum + Number(g.amount || 0), 0);
    const friendGifts = friendGuests.reduce((sum, g) => sum + Number(g.amount || 0), 0);
    const otherGifts = otherGuests.reduce((sum, g) => sum + Number(g.amount || 0), 0);
    const totalAdminGiftAmount = groomGifts + brideGifts + friendGifts + otherGifts;
    
    // Status counts
    const approvedCount = weddingGuests.filter(g => g.status === 'approved').length;
    const pendingCount = weddingGuests.filter(g => g.status === 'pending').length;
    
    return {
      groomGuestsCount: groomGuests.length,
      brideGuestsCount: brideGuests.length,
      friendGuestsCount: friendGuests.length,
      otherGuestsCount: otherGuests.length,

      totalGroomAttendees,
      totalBrideAttendees,
      totalFriendAttendees,
      totalOtherAttendees,
      
      groomGifts,
      brideGifts,
      friendGifts,
      otherGifts,
      
      totalHeadcount,
      totalAdminGiftAmount,
      approvedCount,
      pendingCount,
      totalGuests: weddingGuests.length
    };
  }, [guests, selectedWeddingId, activeWedding, weddings]);

  // Export Selected Wedding List to Excel for Admin
  const exportAdminToExcel = () => {
    const targetWeddingId = selectedWeddingId || activeWedding?.id || (weddings[0]?.id || '');
    const currentWedding = weddings.find(w => w.id === targetWeddingId);
    if (!currentWedding) return;
    
    // Filter guests for this wedding
    const weddingGuests = guests.filter(g => g.wedding_id === targetWeddingId);
    if (weddingGuests.length === 0) {
      alert('មិនមានទិន្នន័យភ្ញៀវនៅក្នុងអាពាហ៍ពិពាហ៍នេះដើម្បីទាញយកឡើយ!');
      return;
    }
    
    // Map with beautiful Khmer column headers
    const dataToExport = weddingGuests.map((g, index) => ({
      'ល.រ': index + 1,
      'ឈ្មោះភ្ញៀវ': g.name,
      'លេខទូរស័ព្ទ': g.phone,
      'ចំនួនអ្នករួមដំណើរ': g.companions,
      'ប្រភេទទំនាក់ទំនង': g.relation_type,
      'ប្រាក់ចងដៃ (USD)': `$${g.amount.toFixed(2)}`,
      'កំណត់សម្គាល់/ពរជ័យ': g.note || '',
      'ស្ថានភាព': g.status === 'approved' ? 'បានអនុម័ត' : 'រង់ចាំការពិនិត្យ',
      'ថ្ងៃចុះឈ្មោះ': g.created_at ? new Date(g.created_at).toLocaleDateString('kh-KH') : ''
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'បញ្ជីភ្ញៀវមង្គលការ');
    
    worksheet['!cols'] = [
      { wch: 6 },  // No
      { wch: 22 }, // Name
      { wch: 15 }, // Phone
      { wch: 15 }, // Companions
      { wch: 18 }, // Relation
      { wch: 14 }, // Amount
      { wch: 35 }, // Blessing notes
      { wch: 15 }, // Status
      { wch: 15 }  // Date
    ];

    const fileName = `បញ្ជីភ្ញៀវ_${currentWedding.title.replace(/\s+/g, '_')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    setAdminPassword('');
  };

  const handleHostLogout = () => {
    setActiveHostWedding(null);
    setHostPassword('');
  };

  return (
    <div className="min-h-screen bg-wedding-pink flex flex-col antialiased">
      {/* Dynamic Connection Banner */}
      <div className="bg-slate-900 text-xs text-white/90 py-2.5 px-4 flex flex-wrap items-center justify-between gap-2 border-b border-rose-100/10 shrink-0">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${useRealSupabase && isSupabaseConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
          <span>
            {useRealSupabase && isSupabaseConnected ? (
              <span className="font-mono text-[10px]">SUPABASE LIVE: {supabaseUrl.substring(0, 30)}...</span>
            ) : (
              <span>របៀបសាកល្បង៖ រក្សាទុកក្នុងកម្មវិធីរុករក (Local DB Mode)</span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 font-sans transition-all py-1 px-3.5 rounded text-white active:scale-95"
            id="btn_db_settings"
          >
            <Database className="w-3.5 h-3.5 text-rose-300" />
            <span>កំណត់ទិន្នន័យ Supabase</span>
          </button>
        </div>
      </div>

      {/* Supabase Config Drawer/Modal */}
      {showSettings && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-rose-100 shadow-2xl p-6 max-w-lg w-full transform transition-all duration-300">
            <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Database className="w-5 h-5 text-wedding-500" />
                <span>ភ្ជាប់ទៅកាន់ Supabase អាសយដ្ឋានផ្ទាល់ខ្លួន</span>
              </h3>
              <button onClick={() => setShowSettings(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <p className="text-xs text-slate-500 mb-4 leading-relaxed">
              អ្នកអាចបំពេញអាសយដ្ឋាន URL និង Anon Keys របស់ Supabase ដើម្បីប្រើប្រាស់ទិន្នន័យផ្ទាល់។ ប្រសិនបើទុកទំនេរ កម្មវិធីនឹងប្រើប្រាស់ LocalStorage សម្រាប់ការសាកល្បង (Offline Demo) ដោយមិនបាត់បង់ទិន្នន័យឡើយ។
            </p>

            <form onSubmit={saveCustomSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">SUPABASE_URL</label>
                <input 
                  type="url" 
                  value={supabaseUrl} 
                  onChange={(e) => setSupabaseUrl(e.target.value)} 
                  placeholder="https://your-project.supabase.co" 
                  className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white transition-all"
                  id="inp_supabase_url"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">SUPABASE_ANON_KEY</label>
                <textarea 
                  value={supabaseAnonKey} 
                  onChange={(e) => setSupabaseAnonKey(e.target.value)} 
                  placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 
                  rows={3}
                  className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white transition-all"
                  id="inp_supabase_key"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={clearCustomSettings} 
                  className="py-2.5 px-4 rounded-xl text-xs font-semibold border border-slate-200 text-rose-600 bg-rose-50 hover:bg-rose-100 transition-all"
                  id="btn_clear_db_settings"
                >
                  សម្អាតការកំណត់
                </button>
                <button 
                  type="submit" 
                  className="py-2.5 px-5 rounded-xl text-xs font-semibold bg-wedding-500 text-white hover:bg-wedding-600 shadow-lg shadow-wedding-500/10 transition-all font-sans"
                  id="btn_save_db_settings"
                >
                  រក្សាទុក និងភ្ជាប់
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Primary Header Area */}
      <header className="bg-white border-b border-wedding-border shadow-xs sticky top-0 z-30 shrink-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Brand/Logo Title */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden flex items-center justify-center bg-white border border-slate-100 shadow-md">
              <img 
                src="/Logo_KSFH.png" 
                alt="Logo KSFH" 
                className="w-full h-full object-contain p-0.5"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-xl font-bold text-wedding-slate tracking-tight font-serif">ប្រព័ន្ធគ្រប់គ្រង និងចុះឈ្មោះភ្ញៀវមង្គលការ</h1>
                <Sparkles className="w-4 h-4 text-wedding-accent animate-pulse hidden sm:block" />
              </div>
              <p className="text-[11px] text-slate-500 font-medium">គាំទ្រការគ្រប់គ្រងថវិកាចងដៃ និងស្ថិតិភ្ញៀវចូលរួមផ្ទាល់ ងាយស្រួលនៅលើទូរស័ព្ទដៃ</p>
            </div>
          </div>

          {/* View Toggles Router */}
          <div className="flex bg-slate-100 p-1.5 rounded-xl items-center border border-slate-200/50">
            <button 
              onClick={() => { setCurrentView('guest'); restartRegistration(); }}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg font-sans text-xs font-bold transition-all ${currentView === 'guest' ? 'bg-white text-wedding-accent shadow-xs ring-1 ring-black/5 border-l-2 border-wedding-accent' : 'text-slate-500 hover:text-slate-850'}`}
              id="tab_guest_view"
            >
              <QrCode className="w-4 h-4" />
              <span>សម្រាប់ភ្ញៀវការ</span>
            </button>
            <button 
              onClick={() => setCurrentView('admin')}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg font-sans text-xs font-bold transition-all ${currentView === 'admin' ? 'bg-white text-wedding-accent shadow-xs ring-1 ring-black/5 border-l-2 border-wedding-accent' : 'text-slate-500 hover:text-slate-850'}`}
              id="tab_admin_view"
            >
              <Users className="w-4 h-4" />
              <span>គណៈកម្មការ (Admin)</span>
            </button>
            <button 
              onClick={() => setCurrentView('host')}
              className={`flex items-center gap-2 py-2 px-4 rounded-lg font-sans text-xs font-bold transition-all ${currentView === 'host' ? 'bg-white text-wedding-accent shadow-xs ring-1 ring-black/5 border-l-2 border-wedding-accent' : 'text-slate-500 hover:text-slate-850'}`}
              id="tab_host_view"
            >
              <Heart className="w-4 h-4" />
              <span>គូស្វាមីភរិយា (Host)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content View Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 main-content-bg">
        
        {/* ==================================================================== */}
        {/* VIEW 1: PUBLIC GUEST VIEW */}
        {/* ==================================================================== */}
        {currentView === 'guest' && (
          <div className="max-w-4xl mx-auto">
            {/* Wedding Selector Dropdown */}
            <div className="premium-stat-card p-5 mb-6">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                សូមជ្រើសរើសពិធីការអាពាហ៍ពិពាហ៍ដែលលោកអ្នកកំពុងចូលរួម៖
              </label>
              <select 
                value={selectedWeddingId}
                onChange={(e) => setSelectedWeddingId(e.target.value)}
                className="w-full text-base font-bold text-slate-800 py-3.5 px-4 bg-rose-50/20 border border-slate-205 rounded-xl focus:outline-none focus:border-wedding-accent focus:bg-white transition-all cursor-pointer"
                id="sel_guest_wedding"
              >
                {weddings.map(w => (
                  <option key={w.id} value={w.id}>{w.title}</option>
                ))}
              </select>
            </div>

            {loading && weddings.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-2xl shadow-xs">
                <div className="w-12 h-12 border-4 border-wedding-450 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-slate-500">កំពុងទាញយកទិន្នន័យ...</p>
              </div>
            ) : !activeWedding ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-300">
                <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500">មិនទាន់មានព្រឹត្តិការណ៍មង្គលការត្រូវបានបង្កើតឡើយ។ សូមបង្កើតនៅក្នុងគណនី Admin ជាមុនសិន។</p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-wedding-border shadow-xl overflow-hidden min-h-[500px]">
                
                {/* Visual Ceremony Hub Card Header */}
                <div className="relative bg-gradient-to-r from-wedding-slate via-slate-800 to-wedding-slate p-8 text-white text-center select-none overflow-hidden pb-12 border-b-4 border-wedding-accent">
                  <div className="relative z-10">
                    <span className="inline-block py-1 px-3 bg-white/20 backdrop-blur-md rounded-full text-[10px] uppercase font-bold tracking-widest mb-3">
                      សូមស្វាគមន៍មកកាន់គេហទំព័រចុះឈ្មោះចូលរួម
                    </span>
                    <h2 className="text-2xl sm:text-3xl font-black mb-2 tracking-tight block drop-shadow-sm font-sans">
                      {activeWedding.title}
                    </h2>
                    <p className="text-white/80 text-xs sm:text-sm font-normal max-w-lg mx-auto">
                      សូមបំពេញព័ត៌មានខាងក្រោមដើម្បីឱ្យគណៈកម្មការរៀបចំតុបង្កើនភាពងាយស្រួល និងកត់ត្រាពរជ័យជូនកូនកំលោះកូនក្រមុំ។
                    </p>
                  </div>
                  {/* Background overlay lights decoration */}
                  <div className="absolute top-0 left-0 w-full h-full bg-radial-gradient from-white/10 to-transparent pointer-events-none opacity-60" />
                </div>

                <div className="p-6 sm:p-10 -mt-6 bg-white rounded-t-3xl relative z-10">
                  {!registrationSubmitted ? (
                    <form onSubmit={handleRegisterGuest} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                      {/* Left Side: Form Details */}
                      <div className="lg:col-span-7 space-y-6">
                        <h3 className="text-md font-bold text-slate-800 border-b pb-2 border-slate-100 flex items-center gap-2">
                          <UserPlus className="w-5 h-5 text-wedding-500" />
                          <span>សូមបំពេញព័ត៌មានលម្អិត</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                              ឈ្មោះលោកអ្នក <span className="text-rose-500">*</span>
                            </label>
                            <input 
                              type="text" 
                              required
                              value={regName}
                              onChange={(e) => setRegName(e.target.value)}
                              placeholder="ឧ. សុខ មករា"
                              className="w-full text-sm font-medium py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-wedding-400 focus:bg-white transition-all shadow-2xs"
                              id="inp_reg_name"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                              លេខទូរស័ព្ទរបស់លោកអ្នក <span className="text-rose-500">*</span>
                            </label>
                            <input 
                              type="tel" 
                              required
                              value={regPhone}
                              onChange={(e) => setRegPhone(e.target.value.replace(/[^0-9]/g, ''))}
                              placeholder="ឧ. 012345678"
                              className="w-full text-sm font-medium py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-wedding-400 focus:bg-white transition-all shadow-2xs"
                              id="inp_reg_phone"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                              ចំនួនអ្នកមកជាមួយ (ក្រៅពីលោកអ្នក)
                            </label>
                            <div className="flex items-center">
                              <button 
                                type="button" 
                                onClick={() => setRegCompanions(Math.max(0, regCompanions - 1))}
                                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 border-y border-l border-slate-200 rounded-l-xl transition-all"
                              >
                                -
                              </button>
                              <input 
                                type="number" 
                                min="0"
                                max="20"
                                value={regCompanions}
                                onChange={(e) => setRegCompanions(Math.max(0, Number(e.target.value) || 0))}
                                className="w-full text-center text-sm font-bold py-3 px-2 bg-slate-50 border-y border-slate-200 focus:outline-none focus:border-wedding-400 focus:bg-white transition-all"
                                id="inp_reg_companions"
                              />
                              <button 
                                type="button" 
                                onClick={() => setRegCompanions(regCompanions + 1)}
                                className="py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 border-y border-r border-slate-200 rounded-r-xl transition-all"
                              >
                                +
                              </button>
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1.5">
                              លោកអ្នកត្រូវជាត្រូវជា...
                            </label>
                            <select 
                              value={regRelation}
                              onChange={(e) => setRegRelation(e.target.value)}
                              className="w-full text-sm font-medium py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-wedding-400 focus:bg-white transition-all cursor-pointer shadow-2xs"
                              id="inp_reg_relation"
                            >
                              <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ</option>
                              <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ</option>
                              <option value="មិត្តភក្តិ">មិត្តភក្តិ</option>
                              <option value="ផ្សេងៗ">ផ្សេងៗ</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center justify-between">
                            <span>ចំនួនប្រាក់ចងដៃ (USD) - បញ្ជាក់បើបានផ្ទេរ</span>
                            <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full font-medium">មិនបង្ខំឡើយ</span>
                          </label>
                          <div className="relative rounded-xl shadow-2xs">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                              <DollarSign className="h-4 w-4 text-emerald-500" />
                            </div>
                            <input 
                              type="number" 
                              min="0"
                              placeholder="0.00"
                              value={regAmount}
                              onChange={(e) => setRegAmount(e.target.value)}
                              className="w-full text-sm font-bold py-3 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-wedding-400 focus:bg-white transition-all text-emerald-600 placeholder:text-slate-300"
                              id="inp_reg_amount"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-700 mb-1.5">
                            មតិជូនពរ/កំណត់សម្គាល់
                          </label>
                          <textarea 
                            rows={3}
                            value={regNote}
                            onChange={(e) => setRegNote(e.target.value)}
                            placeholder="សូមជូនពរជ័យសិរីសួស្តីសិលាភរម្យ..."
                            className="w-full text-sm font-medium p-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-wedding-400 focus:bg-white transition-all shadow-2xs"
                            id="inp_reg_note"
                          />
                        </div>

                        <button 
                          type="submit" 
                          disabled={loading}
                          className="w-full bg-wedding-accent hover:bg-wedding-600 text-white font-sans text-sm font-bold py-4 px-6 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                          id="btn_submit_registration"
                        >
                          <Heart className="w-4 h-4 text-white fill-white/20 animate-pulse" />
                          <span>{loading ? 'កំពុងចុះឈ្មោះ...' : 'ផ្ញើការចុះឈ្មោះ'}</span>
                        </button>
                      </div>

                      {/* Right Side: QR Donation Link */}
                      <div className="lg:col-span-5 bg-gradient-to-tr from-slate-50 to-rose-50/20 border border-rose-100/40 p-6 rounded-2xl flex flex-col justify-between block">
                        <div>
                          <h3 className="text-md font-bold text-slate-800 border-b pb-2 border-slate-100 flex items-center gap-2 mb-4">
                            <QrCode className="w-5 h-5 text-wedding-500" />
                            <span>គណនីចងដៃអនឡាញ</span>
                          </h3>
                          <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                            សម្រាប់ភ្ញៀវកិត្តិយសដែលចង់ផ្ទេរប្រាក់ចងដៃតាមរយៈការស្កេន KHQR (ABA ឬធនាគារដទៃទៀត) សូមប្រើរូបភាពខាងក្រោម៖
                          </p>
                        </div>

                        <div className="mx-auto my-3 bg-white p-4 rounded-2xl shadow-sm border border-rose-50 max-w-[200px] w-full aspect-square flex flex-col items-center justify-center relative group">
                          {activeWedding.khqr_img_url ? (
                            <img 
                              src={activeWedding.khqr_img_url} 
                              alt="Scan to pay KHQR" 
                              className="max-h-full max-w-full rounded object-contain"
                              onError={(e) => {
                                // Default backup QR just in case ImgBB fails
                                e.currentTarget.src = 'https://i.ibb.co/ykYmsn3/khqr-mock.png';
                              }}
                            />
                          ) : (
                            <div className="text-center text-slate-300">
                              <QrCode className="w-12 h-12 mx-auto mb-1" />
                              <span className="text-[10px]">គ្មានរូបភាពកូដ QR</span>
                            </div>
                          )}
                        </div>

                        <div className="mt-4 bg-white/80 border border-rose-100/50 p-3 rounded-xl text-center">
                          <span className="inline-block py-0.5 px-2 bg-gradient-to-r from-pink-50 to-rose-50 border border-rose-100 text-rose-600 font-mono text-[10px] font-bold">
                            ស្កេនទូទាត់រហ័ស (KHQR)
                          </span>
                        </div>
                      </div>
                    </form>
                  ) : (
                    <div className="text-center py-10 px-4 max-w-lg mx-auto">
                      <div className="w-16 h-16 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-500 mx-auto mb-4 border border-emerald-100">
                        <Check className="w-10 h-10" />
                      </div>
                      <h3 className="text-xl font-bold text-slate-800 font-serif mb-2">ចុះឈ្មោះបានជោគជ័យ!</h3>
                      <p className="text-xs text-slate-500 mb-6 font-medium">
                        ការចុះឈ្មោះចូលរួមពិធីអាពាហ៍ពិពាហ៍របស់លោកអ្នកត្រូវបានកត់ត្រាទុកដោយជោគជ័យ។ គណៈកម្មការសូមថ្លែងអំណរគុណយ៉ាងជ្រាលជ្រៅចំពោះវត្តមានដ៏ឧត្តុង្គឧត្តមរបស់អ្នក!
                      </p>

                      {submittedGuestInfo && (
                        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 mb-6 text-left space-y-3">
                          <div className="flex justify-between items-center border-b pb-2 border-slate-200/50">
                            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">ឈ្មោះភ្ញៀវ</span>
                            <span className="text-xs font-bold text-slate-800">{submittedGuestInfo.name}</span>
                          </div>
                          <div className="flex justify-between items-center border-b pb-2 border-slate-200/50">
                            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">លេខទូរស័ព្ទ</span>
                            <span className="text-xs font-bold text-slate-800 font-mono">{submittedGuestInfo.phone}</span>
                          </div>
                          <div className="flex justify-between items-center border-b pb-2 border-slate-200/50">
                            <span className="text-[11px] text-slate-405 font-bold uppercase tracking-wider">អ្នករួមដំណើរ</span>
                            <span className="text-xs font-bold text-slate-800">+{submittedGuestInfo.companions} នាក់</span>
                          </div>
                          <div className="flex justify-between items-center border-b pb-2 border-slate-200/50">
                            <span className="text-[11px] text-slate-405 font-bold uppercase tracking-wider">ចំណងដៃ</span>
                            <span className="text-xs font-bold text-emerald-600 font-mono">${submittedGuestInfo.amount.toFixed(2)}</span>
                          </div>
                          {submittedGuestInfo.note && (
                            <div className="pt-1">
                              <span className="block text-[11px] text-slate-405 font-bold uppercase tracking-wider mb-1">មតិជូនពរ</span>
                              <p className="text-xs text-slate-650 bg-white p-3 rounded-lg border border-slate-100 italic leading-relaxed">
                                "{submittedGuestInfo.note}"
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      <button 
                        onClick={restartRegistration}
                        className="p-3 px-6 bg-wedding-accent hover:bg-wedding-600 text-white font-sans text-xs font-bold rounded-xl shadow-md cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 mx-auto"
                        id="btn_success_register_again"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>ចុះឈ្មោះភ្ញៀវផ្សេងទៀត</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {currentView === 'admin' && (
          <div>
            {!isAdminLoggedIn ? (
              /* Admin Login Form */
              <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-wedding-border shadow-xl p-8">
                <div className="text-center mb-8">
                  <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center text-wedding-accent mx-auto mb-3">
                    <Lock className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-wedding-slate font-serif">ផ្ទៀងផ្ទាត់គណនីគណៈកម្មការ (Admin)</h3>
                  <p className="text-xs text-slate-500">សូមបញ្ចូលគណនីគ្រប់គ្រងព្រឹត្តិការណ៍មង្គលការរបស់លោកអ្នក</p>
                </div>

                {adminLoginError && (
                  <div className="bg-rose-50 border border-rose-250 text-rose-600 text-xs p-3.5 rounded-xl mb-6 text-center font-medium">
                    {adminLoginError}
                  </div>
                )}

                <form onSubmit={handleAdminLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-wedding-slate mb-1.5">គណនី / Username</label>
                    <input 
                      type="text" 
                      required
                      value={adminUsername}
                      onChange={(e) => setAdminUsername(e.target.value)}
                      placeholder="បញ្ចូលឈ្មោះគណនី" 
                      className="w-full text-sm py-3 px-4 bg-slate-50 border border-wedding-border rounded-xl focus:outline-none focus:border-wedding-accent focus:bg-white transition-all shadow-2xs"
                      id="inp_admin_user"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-wedding-slate mb-1.5">លេខកូដសម្ងាត់ / Password</label>
                    <input 
                      type="password" 
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="បញ្ចូលលេខសម្ងាត់" 
                      className="w-full text-sm py-3 px-4 bg-slate-50 border border-wedding-border rounded-xl focus:outline-none focus:border-wedding-accent focus:bg-white transition-all shadow-2xs"
                      id="inp_admin_pass"
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-wedding-accent hover:bg-wedding-600 text-white font-sans text-sm font-bold py-3.5 px-6 rounded-xl shadow-md transition-all cursor-pointer"
                    id="btn_admin_login_submit"
                  >
                    ចាកចូលគណនី (Login)
                  </button>
                </form>
              </div>
            ) : (
              /* Actual Admin Content */
              <div>
                {/* Admin Header with title and quick actions */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6 bg-white border border-wedding-border p-5 rounded-2xl">
                  <div>
                    <h2 className="text-lg font-bold font-serif text-wedding-slate flex items-center gap-2">
                      <span>ផ្ទាំងគ្រប់គ្រងគណៈកម្មការរៀបចំការ (Admin Dashboard)</span>
                    </h2>
                    <p className="text-xs text-slate-500">គ្រប់គ្រងបញ្ជីឈ្មោះភ្ញៀវ បញ្ជាក់ការយល់ព្រម និងកែសម្រួលព័ត៌មាន KHQR</p>
                  </div>
                  
                  <div className="flex items-center gap-2.5">
                    <button 
                      onClick={() => setShowCreateWeddingModal(true)}
                      className="flex items-center gap-1.5 py-2.5 px-4 bg-wedding-accent hover:bg-wedding-600 text-white font-sans text-xs font-bold rounded-xl shadow-xs active:scale-95 transition-all cursor-pointer"
                      id="btn_admin_add_wedding"
                    >
                      <Plus className="w-4 h-4 text-white" />
                      <span>បង្កើតអាពាហ៍ពិពាហ៍ថ្មី</span>
                    </button>
                    <button 
                      onClick={handleAdminLogout}
                      className="flex items-center gap-1.5 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-sans text-xs font-bold rounded-xl active:scale-95 transition-all border border-wedding-border cursor-pointer"
                      id="btn_admin_logout"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>ចាកចេញ</span>
                    </button>
                  </div>
                </div>

                {/* Main Admin Controller Split Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
                  
                  {/* Left Column Controls: Selector Events */}
                  <div className="lg:col-span-1 premium-stat-card p-5 space-y-4">
                    <div>
                      <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        ជ្រើសរើសអាពាហ៍ពិពាហ៍៖
                      </h3>
                      <select 
                        value={selectedWeddingId}
                        onChange={(e) => setSelectedWeddingId(e.target.value)}
                        className="w-full text-xs font-bold text-slate-800 py-3 px-3 bg-rose-50/20 border border-wedding-border rounded-xl focus:outline-none focus:border-wedding-accent cursor-pointer"
                        id="sel_admin_wedding"
                      >
                        {weddings.map(w => (
                          <option key={w.id} value={w.id}>{w.title}</option>
                        ))}
                      </select>
                    </div>

                    {activeWedding && (
                      <div className="bg-rose-50/20 border border-wedding-border rounded-xl p-4 space-y-2">
                        <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">គណនីសម្រាប់គូស្វាមីភរិយា៖</span>
                        <div className="text-xs text-slate-700 space-y-1 bg-white p-2.5 rounded border border-wedding-border font-sans">
                          <div>គណនី៖ <strong className="font-mono text-[11px] text-wedding-accent">{activeWedding.host_username}</strong></div>
                          <div>លេខសម្ងាត់៖ <strong className="font-mono text-[11px] text-wedding-accent">{activeWedding.host_password}</strong></div>
                        </div>
                        <div className="text-[10px] text-slate-400 italic pt-1 border-t border-slate-200/50">
                          *គូស្វាមីភរិយាប្រើប្រាស់គណនីនេះដើម្បីចូលអានរបាយការណ៍ និងទាញយក Excel តែប៉ុណ្ណោះ។
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column Content: Table of Registered Guests */}
                  <div className="lg:col-span-3 space-y-6">
                    
                    {/* Visual Graphics Dashboard */}
                    <div className="bg-white border border-wedding-border rounded-2xl p-5 shadow-xs space-y-5">
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-wedding-border/60">
                        <div className="flex items-center gap-2">
                          <BarChart2 className="w-5 h-5 text-wedding-accent" />
                          <div>
                            <h4 className="font-bold text-wedding-slate text-sm font-serif">ផ្ទាំងវិភាគ និងក្រាហ្វិកសង្ខេប (Analytics & Visual Graphics)</h4>
                            <p className="text-[10px] text-slate-500">ទិន្នន័យស្ថិតិលម្អិត និងរំហូរថវិកាមង្គលការរបស់ភ្ញៀវ</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 text-[11px] font-bold text-wedding-accent bg-wedding-accent/10 py-1 px-2.5 rounded-full">
                          <TrendingUp className="w-3.5 h-3.5" />
                          <span>សរុប {adminStats.totalHeadcount} នាក់</span>
                        </div>
                      </div>

                      {/* Graphics Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        
                        {/* 1. Relationship Distribution Chart */}
                        <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">ចំណែកចំណងមិត្តភាព</span>
                            <h5 className="font-bold text-slate-800 text-xs mt-0.5 font-serif">ប្រភេទទំនាក់ទំនងភ្ញៀវ</h5>
                          </div>
                          
                          <div className="space-y-2 mt-4">
                            {[
                              { label: 'ខាងកូនកំលោះ', count: adminStats.totalGroomAttendees, gifts: adminStats.groomGifts, color: 'bg-indigo-500', barColor: '#6366f1' },
                              { label: 'ខាងកូនក្រមុំ', count: adminStats.totalBrideAttendees, gifts: adminStats.brideGifts, color: 'bg-rose-500', barColor: '#f43f5e' },
                              { label: 'មិត្តភក្តិ', count: adminStats.totalFriendAttendees, gifts: adminStats.friendGifts, color: 'bg-blue-500', barColor: '#3b82f6' },
                              { label: 'ផ្សេងៗ', count: adminStats.totalOtherAttendees, gifts: adminStats.otherGifts, color: 'bg-amber-500', barColor: '#f59e0b' }
                            ].map((item, idx) => {
                              const pct = adminStats.totalHeadcount > 0 ? (item.count / adminStats.totalHeadcount) * 100 : 0;
                              return (
                                <div key={idx} className="space-y-1">
                                  <div className="flex justify-between text-[11px] font-sans font-medium text-slate-600">
                                    <span className="flex items-center gap-1.5 leading-none">
                                      <span className={`w-2 h-2 rounded-full ${item.color}`}></span>
                                      {item.label}
                                    </span>
                                    <span>{item.count} នាក់ ({pct.toFixed(0)}%)</span>
                                  </div>
                                  <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                                    <div 
                                      className={`h-full ${item.color} rounded-full transition-all duration-500`}
                                      style={{ width: `${pct}%` }}
                                    ></div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* 2. Visual Money Graph (Interactive Bar Chart SVG) */}
                        <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl">
                          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">ចំណូលប្រាក់ចងដៃ</span>
                          <div className="flex justify-between items-center mt-0.5 mb-3">
                            <h5 className="font-bold text-slate-800 text-xs font-serif">សរុប៖ ${adminStats.totalAdminGiftAmount.toLocaleString()}</h5>
                          </div>

                          {/* Dynamic SVG Bar Chart */}
                          <div className="h-28 w-full flex items-end gap-3 pt-3">
                            {[
                              { label: 'កូនកំលោះ', value: adminStats.groomGifts, color: 'from-indigo-400 to-indigo-600' },
                              { label: 'កូនក្រមុំ', value: adminStats.brideGifts, color: 'from-rose-400 to-rose-600' },
                              { label: 'មិត្តភក្តិ', value: adminStats.friendGifts, color: 'from-blue-400 to-blue-600' },
                              { label: 'ផ្សេងៗ', value: adminStats.otherGifts, color: 'from-amber-400 to-amber-600' }
                            ].map((bar, idx) => {
                              const maxVal = Math.max(adminStats.groomGifts, adminStats.brideGifts, adminStats.friendGifts, adminStats.otherGifts, 100);
                              const heightPct = (bar.value / maxVal) * 100;
                              return (
                                <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group cursor-help">
                                  <div className="relative w-full flex justify-center">
                                    {/* Tooltip */}
                                    <span className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[9px] font-mono py-0.5 px-1.5 rounded shadow z-10 whitespace-nowrap">
                                      ${bar.value.toLocaleString()}
                                    </span>
                                    <div 
                                      className={`w-full max-w-[28px] rounded-t-lg bg-gradient-to-t ${bar.color} transition-all duration-700`}
                                      style={{ height: `${Math.max(heightPct, 5)}%` }}
                                    ></div>
                                  </div>
                                  <span className="text-[9px] font-bold text-slate-500 font-sans tracking-tight whitespace-nowrap">
                                    {bar.label}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Verification Gauge Circular Chart */}
                        <div className="bg-slate-50/50 border border-slate-100 p-4 rounded-xl flex flex-col justify-between">
                          <div>
                            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">ស្ថានភាពផ្ទៀងផ្ទាត់</span>
                            <h5 className="font-bold text-slate-800 text-xs mt-0.5 font-serif">ការអនុម័តបញ្ជីឈ្មោះភ្ញៀវ</h5>
                          </div>

                          <div className="flex items-center gap-4 mt-3 mb-1">
                            {/* SVG Circle Gauge */}
                            <div className="relative w-18 h-18 shrink-0">
                              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                <path
                                  className="text-slate-200"
                                  strokeWidth="3.5"
                                  stroke="currentColor"
                                  fill="none"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path
                                  className="text-wedding-accent transition-all duration-1000 ease-out"
                                  strokeDasharray={`${adminStats.totalGuests > 0 ? (adminStats.approvedCount / adminStats.totalGuests) * 100 : 0}, 100`}
                                  strokeWidth="3.5"
                                  strokeLinecap="round"
                                  stroke="currentColor"
                                  fill="none"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-xs font-black text-slate-800 font-mono">
                                  {adminStats.totalGuests > 0 ? ((adminStats.approvedCount / adminStats.totalGuests) * 100).toFixed(0) : 0}%
                                </span>
                                <span className="text-[7px] text-slate-400 font-bold uppercase tracking-tight">បានអនុម័ត</span>
                              </div>
                            </div>

                            <div className="space-y-1 flex-1 select-none">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="flex items-center gap-1 text-emerald-650 font-medium">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                  យល់ព្រម
                                </span>
                                <span className="font-mono font-bold text-slate-700">{adminStats.approvedCount}</span>
                              </div>
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="flex items-center gap-1 text-rose-500 font-medium">
                                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
                                  រង់ចាំពិនិត្យ
                                </span>
                                <span className="font-mono font-bold text-slate-700">{adminStats.pendingCount}</span>
                              </div>
                              <div className="h-px bg-slate-200/50 my-1"></div>
                              <div className="flex items-center justify-between text-[10px] text-slate-400 font-medium">
                                <span>សរុបគណនា</span>
                                <span>{adminStats.totalGuests} ក្រុម</span>
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>
                    </div>

                    <div className="premium-table-container shadow-xs">
                      
                      {/* Filter Controls Header */}
                      <div className="p-4 sm:p-5 border-b border-wedding-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-slate-50/50">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-wedding-slate text-md font-serif">បញ្ជីឈ្មោះភ្ញៀវចុះឈ្មោះ ({filteredAdminGuests.length})</h3>
                          <span className="text-[10px] bg-wedding-accent/10 text-wedding-accent px-2 py-0.5 rounded-full font-bold">
                            {guests.filter(g => g.wedding_id === (selectedWeddingId || activeWedding?.id || (weddings[0]?.id || ''))).length} សរុប
                          </span>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          <button 
                            onClick={exportAdminToExcel}
                            className="flex items-center justify-center gap-1.5 py-2 px-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer active:scale-95"
                            id="btn_admin_export_excel"
                          >
                            <Download className="w-3.5 h-3.5 text-white animate-bounce" />
                            <span>ទាញយក Excel</span>
                          </button>
                          <button 
                            onClick={() => setShowManualAddModal(true)}
                            className="flex items-center justify-center gap-1.5 py-2 px-4 bg-wedding-accent text-white hover:bg-wedding-600 font-sans text-xs font-bold rounded-xl transition-all shadow-2xs cursor-pointer active:scale-95"
                            id="btn_open_manual_modal"
                          >
                            <UserPlus className="w-3.5 h-3.5 text-white" />
                            <span>បន្ថែមភ្ញៀវដោយផ្ទាល់</span>
                          </button>
                        </div>
                      </div>

                      {/* Search Bar Inputs */}
                      <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 border-b border-wedding-border bg-white">
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                            <Search className="h-3.5 w-3.5 text-slate-400" />
                          </span>
                          <input 
                            type="text"
                            placeholder="ស្វែងរកតាមឈ្មោះ ឬលេខទូរស័ព្ទ..."
                            value={adminSearch}
                            onChange={(e) => setAdminSearch(e.target.value)}
                            className="w-full text-xs py-2.5 pl-9 pr-3 block bg-slate-50 border border-wedding-border rounded-lg focus:outline-none focus:border-wedding-accent focus:bg-white"
                            id="inp_admin_search"
                          />
                        </div>

                        <div>
                          <select 
                            value={adminRelationFilter}
                            onChange={(e) => setAdminRelationFilter(e.target.value)}
                            className="w-full text-xs py-2.5 px-3 block bg-slate-50 border border-wedding-border rounded-lg focus:outline-none focus:border-wedding-accent cursor-pointer"
                            id="sel_admin_filter_relation"
                          >
                            <option value="all">ប្រភេទទំនាក់ទំនង (ទាំងអស់)</option>
                            <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ</option>
                            <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ</option>
                            <option value="មិត្តភក្តិ">មិត្តភក្តិ</option>
                            <option value="ផ្សេងៗ">ផ្សេងៗ</option>
                          </select>
                        </div>

                        <div>
                          <select 
                            value={adminStatusFilter}
                            onChange={(e) => setAdminStatusFilter(e.target.value)}
                            className="w-full text-xs py-2.5 px-3 block bg-slate-50 border border-wedding-border rounded-lg focus:outline-none focus:border-wedding-accent cursor-pointer"
                            id="sel_admin_filter_status"
                          >
                            <option value="all">ស្ថានភាព (ទាំងអស់)</option>
                            <option value="pending">រង់ចាំការពិនិត្យ (Pending)</option>
                            <option value="approved">បានអនុម័ត (Approved)</option>
                          </select>
                        </div>
                      </div>

                      {/* Guest Table Container */}
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-wedding-border">
                          <thead className="bg-slate-50/70">
                            <tr>
                              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">ឈ្មោះភ្ញៀវ/ទូរស័ព្ទ</th>
                              <th className="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">រួមដំណើរ</th>
                              <th className="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">ត្រូវជា</th>
                              <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">ប្រាក់ចងដៃ</th>
                              <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">កំណត់សម្គាល់</th>
                              <th className="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">ស្ថានភាព</th>
                              <th className="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">សកម្មភាព</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-slate-100">
                            {filteredAdminGuests.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-xs font-sans">
                                  មិនមានភ្ញៀវចុះឈ្មោះត្រូវតាមតម្រូវការស្វែងរកឡើយ។
                                </td>
                              </tr>
                            ) : (
                              filteredAdminGuests.map((gst) => (
                                <tr key={gst.id} className="hover:bg-rose-50/10 transition-colors">
                                  <td className="px-4 py-3">
                                    <div className="font-bold text-slate-800 text-xs">{gst.name}</div>
                                    <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                                      <Phone className="w-2.5 h-2.5 stroke-[1.5]" />
                                      <span>{gst.phone}</span>
                                    </div>
                                  </td>
                                  <td className="px-4 py-3 text-center text-xs font-mono font-bold text-slate-700">
                                    {gst.companions > 0 ? `+${gst.companions}` : '-'}
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    <span className={`inline-block py-0.5 px-2 rounded-full text-[10px] font-semibold ${
                                      gst.relation_type === 'ខាងកូនកំលោះ' ? 'bg-blue-50 text-blue-700 border border-blue-100' : 
                                      gst.relation_type === 'ខាងកូនក្រមុំ' ? 'bg-pink-50 text-pink-700 border border-pink-100' :
                                      gst.relation_type === 'មិត្តភក្តិ' ? 'bg-purple-50 text-purple-700 border border-purple-100' :
                                      'bg-slate-50 text-slate-600 border border-slate-100'
                                    }`}>
                                      {gst.relation_type}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right font-bold text-emerald-600 text-xs font-mono">
                                    ${gst.amount.toFixed(2)}
                                  </td>
                                  <td className="px-4 py-3">
                                    <p className="text-[10px] text-slate-500 max-w-[140px] truncate" title={gst.note}>
                                      {gst.note || <span className="text-slate-350 italic">គ្មាន</span>}
                                    </p>
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    <span className={`inline-flex items-center gap-1 py-0.5 px-2.5 rounded-full text-[10px] font-bold ${
                                      gst.status === 'approved' 
                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                        : 'bg-amber-50 text-amber-700 border border-amber-100'
                                    }`}>
                                      {gst.status === 'approved' ? (
                                        <>
                                          <Check className="w-2.5 h-2.5 text-emerald-600" />
                                          <span>បានអនុម័ត</span>
                                        </>
                                      ) : (
                                        <>
                                          <Clock className="w-2.5 h-2.5 text-amber-600 animate-pulse" />
                                          <span>រង់ចាំការពិនិត្យ</span>
                                        </>
                                      )}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-center">
                                    <div className="flex items-center justify-center gap-1">
                                      {gst.status === 'pending' && (
                                        <button 
                                          onClick={() => handleApproveGuest(gst.id)}
                                          className="p-1 px-2.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-250 text-emerald-750 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                          title="Approve Guest"
                                          id={`btn_approve_${gst.id}`}
                                        >
                                          <span>អនុម័ត</span>
                                        </button>
                                      )}
                                      <button 
                                        onClick={() => handleDeleteGuest(gst.id)}
                                        className="p-1 px-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer active:scale-95"
                                        title="Delete Guest"
                                        id={`btn_delete_${gst.id}`}
                                      >
                                        <Trash2 className="w-3.5 h-3.5 text-wedding-accent" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>

                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>
        )}

        {/* ==================================================================== */}
        {/* VIEW 3: HOST WEDDING OWNER VIEW */}
        {/* ==================================================================== */}
        {currentView === 'host' && (
          <div>
            {!activeHostWedding ? (
              /* Host Login Form */
              <div className="max-w-md mx-auto my-12 bg-white rounded-2xl border border-rose-100 shadow-xl p-8">
                <div className="text-center mb-8">
                  <div className="w-12 h-12 bg-pink-50 rounded-full flex items-center justify-center text-wedding-550 mx-auto mb-3">
                    <Heart className="w-6 h-6 shrink-0 fill-wedding-300" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">ផ្ទៀងផ្ទាត់គណនីគូស្វាមីភរិយា (Host)</h3>
                  <p className="text-xs text-slate-400">សូមបញ្ចូលគណនី និងលេខកូដសម្ងាត់ដែលផ្ដល់ជូនដោយគណៈកម្មការ</p>
                </div>

                {hostLoginError && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-600 text-xs p-3.5 rounded-xl mb-6 text-center font-medium">
                    {hostLoginError}
                  </div>
                )}

                <form onSubmit={handleHostLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 font-sans">ឈ្មោះគណនីគូស្នេហ៍ / Host Username</label>
                    <input 
                      type="text" 
                      required
                      value={hostUsername}
                      onChange={(e) => setHostUsername(e.target.value)}
                      placeholder="ឧ. botra_sochyata" 
                      className="w-full text-sm py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-wedding-400 focus:bg-white transition-all shadow-2xs"
                      id="inp_host_user"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5 font-sans">លេខកូដសំបុត្រសម្ងាត់ / Host Password</label>
                    <input 
                      type="password" 
                      required
                      value={hostPassword}
                      onChange={(e) => setHostPassword(e.target.value)}
                      placeholder="បញ្ចូលលេខសម្ងាត់" 
                      className="w-full text-sm py-3 px-4 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-wedding-400 focus:bg-white transition-all shadow-2xs"
                      id="inp_host_pass"
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="w-full bg-wedding-500 hover:bg-wedding-600 text-white py-3 px-4 rounded-xl font-sans text-xs font-bold shadow-md hover:shadow-lg transition-all pt-3.5 pb-3.5 cursor-pointer"
                    id="btn_host_login_submit"
                  >
                    ចូលគណនីរបាយការណ៍
                  </button>
                </form>

                <div className="mt-6 pt-4 border-t border-slate-100 text-center">
                  <p className="text-[10px] text-slate-400">
                    គណនីគំរូសាកល្បង៖ <code className="font-semibold px-1 rounded bg-slate-100">botra_sochyata</code> ឬ <code className="font-semibold px-1 rounded bg-slate-100">vattanak_tevy</code><br />
                    លេខសម្ងាត់៖ <code className="font-semibold px-1 rounded bg-slate-100 font-mono">wedding2026</code> ឬ <code className="font-semibold px-1 rounded bg-slate-100 font-mono">love2026</code>
                  </p>
                </div>
              </div>
            ) : (
              /* Host Authenticated Reporting Suite */
              <div className="space-y-6">
                
                {/* Host Card Dashboard Banner Jumbotron */}
                <div className="relative bg-gradient-to-tr from-stone-900 to-rose-950 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 overflow-hidden">
                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="py-0.5 px-2 bg-wedding-500 text-white font-bold text-[8px] rounded-full uppercase tracking-wider">
                        គណនីម្ចាស់ពិធី (Owner View)
                      </span>
                      <span className="text-wedding-200 font-sans text-[10px] font-semibold border-l border-wedding-200/20 pl-2">របាយការណ៍សង្ខេបអាពាហ៍ពិពាហ៍</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-50 font-sans">{activeHostWedding.title}</h2>
                    <p className="text-xs text-slate-350 mt-1 max-w-lg">
                      សូមអបអរសាទរគូស្វាមីភរិយាថ្មី! នេះជាមជ្ឈមណ្ឌលផ្ទុករបាយការណ៍ភ្ញៀវដែលបានកក់ និងចងដៃអនឡាញ។ លទ្ធភាពប្រើប្រាស់របស់អ្នកគឺ <strong className="text-wedding-300 font-normal underline">អានតែប៉ុណ្ណោះ</strong> (Read-Only)។
                    </p>
                  </div>

                  <div className="relative z-10 shrink-0 flex flex-wrap items-center gap-3">
                    <button 
                      onClick={exportToExcel}
                      disabled={filteredHostGuests.length === 0}
                      className="flex items-center gap-1.5 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-sans text-xs font-bold rounded-xl transition-all shadow cursor-pointer disabled:opacity-50"
                      id="btn_export_excel"
                    >
                      <Download className="w-4 h-4" />
                      <span>ទាញយក Excel បញ្ជីភ្ញៀវ</span>
                    </button>
                    <button 
                      onClick={handleHostLogout}
                      className="flex items-center gap-1.5 py-2.5 px-3.5 bg-white/10 hover:bg-white/20 border border-white/10 text-white hover:text-rose-200 font-sans text-xs font-bold rounded-xl transition-all cursor-pointer"
                      id="btn_host_logout"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>ចាកចេញ</span>
                    </button>
                  </div>
                  {/* Decorative faint pattern */}
                  <div className="absolute right-0 bottom-0 top-0 left-0 bg-radial-gradient from-rose-500/10 to-transparent pointer-events-none opacity-40 rotate-12Scale transition-transform duration-1000" />
                </div>

                 {/* 3 Styled Statistical Cards Requested */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  
                  {/* Stats Card 1: Total Registered Groups */}
                  <div className="premium-stat-card p-6 flex items-center gap-4 relative overflow-hidden group">
                    <div className="w-12 h-12 bg-rose-50 text-wedding-accent rounded-xl flex items-center justify-center shrink-0 border border-rose-100">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">ក្រុមភ្ញៀវកក់ទុកសរុប</span>
                      <strong className="block text-2xl font-bold text-wedding-accent font-serif leading-none mt-1">{hostStats.groupsCount} ក្រុម</strong>
                      <span className="text-[9px] text-slate-400 mt-1 block">រួមមានទាំងភ្ញៀវរង់ចាំការពិនិត្យ</span>
                    </div>
                  </div>

                  {/* Stats Card 2: Actual Total Attendees (Approved guests + companions) */}
                  <div className="premium-stat-card p-6 flex items-center gap-4 relative overflow-hidden group">
                    <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center shrink-0 border border-blue-100">
                      <UserCheck className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">អ្នកចូលរួមផ្ទាល់សរុប</span>
                      <strong className="block text-2xl font-bold text-wedding-accent font-serif leading-none mt-1">{hostStats.totalAttendees} នាក់</strong>
                      <span className="text-[9px] text-slate-400 mt-1 block">ភ្ញៀវផ្លូវការ + ជនរួមដំណើរ (បានអនុម័ត)</span>
                    </div>
                  </div>

                  {/* Stats Card 3: Total Gift Money (Approved $ amount) */}
                  <div className="premium-stat-card p-6 flex items-center gap-4 relative overflow-hidden group">
                    <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0 border border-emerald-100">
                      <DollarSign className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">ថវិកាប្រាក់ចងដៃសរុប</span>
                      <strong className="block text-2xl font-bold text-emerald-600 font-serif leading-none mt-1">${hostStats.totalGiftAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                      <span className="text-[9px] text-slate-400 mt-1 block">គិតតែគណនីដែលបានបញ្ជាក់អនុម័ត</span>
                    </div>
                  </div>

                </div>

                {/* Live Host Guest Search & Analytics Table */}
                <div className="bg-white border border-rose-100 rounded-2xl shadow-xs overflow-hidden">
                  
                  {/* Table title with filtering capabilities */}
                  <div className="p-4 sm:p-5 border-b border-rose-50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-wedding-500 shrink-0" />
                      <h3 className="font-bold text-slate-800 text-sm">បញ្ជីលម្អិតអ្នកចូលរួមសម្រង់ស្ថិតិ</h3>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Search className="h-3.5 w-3.5 text-slate-400" />
                        </span>
                        <input 
                          type="text"
                          placeholder="ស្វែងរកតាមឈ្មោះ ឬទូរស័ព្ទ..."
                          value={hostSearch}
                          onChange={(e) => setHostSearch(e.target.value)}
                          className="w-full text-xs py-2 pl-8 pr-3 bg-slate-50 border border-slate-250 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white"
                          id="inp_host_search"
                        />
                      </div>

                      <select 
                        value={hostRelationFilter}
                        onChange={(e) => setHostRelationFilter(e.target.value)}
                        className="text-xs py-2 px-3 bg-slate-50 border border-slate-250 rounded-lg focus:outline-none focus:border-wedding-400 cursor-pointer"
                        id="sel_host_relation_filter"
                      >
                        <option value="all">ទំនាក់ទំនង (ទាំងអស់)</option>
                        <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ</option>
                        <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ</option>
                        <option value="មិត្តភក្តិ">មិត្តភក្តិ</option>
                        <option value="ផ្សេងៗ">ផ្សេងៗ</option>
                      </select>
                    </div>
                  </div>

                  {/* Guest Table (Read Only for Owner Bride/Groom) */}
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                      <thead className="bg-slate-50/70">
                        <tr>
                          <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">ឈ្មោះភ្ញៀវ/លេខទូរស័ព្ទ</th>
                          <th className="px-5 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">អ្នកមកជាមួយ</th>
                          <th className="px-5 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">ប្រភេទទំនាក់ទំនង</th>
                          <th className="px-5 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wider">ប្រាក់ចងដៃ (USD)</th>
                          <th className="px-5 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wider">សារពរជ័យ និងកំណត់សម្គាល់</th>
                          <th className="px-5 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wider">ស្ថានភាពទិន្នន័យ</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-100">
                        {filteredHostGuests.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-12 text-center text-slate-400 text-xs">
                              មិនទាន់មានភ្ញៀវចុះឈ្មោះក្នុងប្រភេទនេះឡើយ។
                            </td>
                          </tr>
                        ) : (
                          filteredHostGuests.map((gst) => (
                            <tr key={gst.id} className="hover:bg-rose-50/5">
                              <td className="px-5 py-3.5">
                                <div className="font-bold text-slate-800 text-xs">{gst.name}</div>
                                <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex items-center gap-1">
                                  <Phone className="w-2.5 h-2.5" />
                                  <span>{gst.phone}</span>
                                </div>
                              </td>
                              <td className="px-5 py-3.5 text-center text-xs font-mono font-bold text-slate-650">
                                {gst.companions > 0 ? `+${gst.companions}` : '-'}
                              </td>
                              <td className="px-5 py-3.5 text-center">
                                <span className={`inline-block py-0.5 px-2 rounded-full text-[10px] font-semibold ${
                                  gst.relation_type === 'ខាងកូនកំលោះ' ? 'bg-blue-50 text-blue-700 border border-blue-105' : 
                                  gst.relation_type === 'ខាងកូនក្រមុំ' ? 'bg-pink-50 text-pink-700 border border-pink-105' :
                                  gst.relation_type === 'មិត្តភក្តិ' ? 'bg-purple-50 text-purple-750 border border-purple-105' :
                                  'bg-slate-50 text-slate-600 border border-slate-105'
                                }`}>
                                  {gst.relation_type}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right font-bold text-emerald-600 text-xs font-mono">
                                ${gst.amount.toFixed(2)}
                              </td>
                              <td className="px-5 py-3.5">
                                <span className="text-[11px] text-slate-500 italic block max-w-xs whitespace-pre-line leading-relaxed">
                                  {gst.note ? `"${gst.note}"` : <span className="text-slate-300 italic">គ្មានការបញ្ជាក់</span>}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-center">
                                <span className={`inline-flex items-center gap-1 py-0.5 px-2 rounded-full text-[10px] font-bold ${
                                  gst.status === 'approved' 
                                    ? 'bg-emerald-50 text-emerald-700' 
                                    : 'bg-amber-50 text-amber-700'
                                }`}>
                                  {gst.status === 'approved' ? (
                                    <>
                                      <Check className="w-2.5 h-2.5" />
                                      <span>បានអនុម័ត</span>
                                    </>
                                  ) : (
                                    <>
                                      <Clock className="w-2.5 h-2.5" />
                                      <span>រង់ចាំការពិនិត្យ</span>
                                    </>
                                  )}
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                </div>

              </div>
            )}
          </div>
        )}

      </main>

      {/* ==================================================================== */}
      {/* DIALOG/MODALS AREA */}
      {/* ==================================================================== */}

      {/* MODAL 1: ADMIN CREATE EVENT */}
      {showCreateWeddingModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-rose-100 shadow-2xl p-6 max-w-md w-full transform transition-all duration-300">
            <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
              <h3 className="text-md font-bold text-slate-800 flex items-center gap-2">
                <Heart className="w-5 h-5 text-wedding-500 fill-wedding-200" />
                <span>បង្កើតកម្មវិធីអាពាហ៍ពិពាហ៍ថ្មី</span>
              </h3>
              <button onClick={() => setShowCreateWeddingModal(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateWedding} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ឈ្មោះកម្មវិធីមង្គលការ (Khmer) <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  required
                  value={newWeddingTitle}
                  onChange={(e) => setNewWeddingTitle(e.target.value)}
                  placeholder="ឧ. មង្គលការ ហេង & ទេវី" 
                  className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white"
                  id="inp_new_wedding_title"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">គណនីម្ចាស់ពិធី (Host Username) <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  required
                  value={newWeddingHostUser}
                  onChange={(e) => setNewWeddingHostUser(e.target.value)}
                  placeholder="ឧ. heng_tevy" 
                  className="w-full text-xs font-mono py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white"
                  id="inp_new_wedding_host_user"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">លេខសម្ងាត់ (Host Password) <span className="text-rose-500">*</span></label>
                <input 
                  type="text" 
                  required
                  value={newWeddingHostPass}
                  onChange={(e) => setNewWeddingHostPass(e.target.value)}
                  placeholder="បញ្ចូលលេខសម្ងាត់" 
                  className="w-full text-xs font-mono py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white"
                  id="inp_new_wedding_host_pass"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                  <span>តំណរក្សារូបភាព KHQR (ImgBB Link)</span>
                  <span className="text-[9px] text-slate-400 font-medium">ទុកទទេដើម្បីប្រើលម្អ</span>
                </label>
                <input 
                  type="url" 
                  value={newWeddingKhqr}
                  onChange={(e) => setNewWeddingKhqr(e.target.value)}
                  placeholder="https://i.ibb.co/.../qr.jpg" 
                  className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white"
                  id="inp_new_wedding_khqr"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowCreateWeddingModal(false)}
                  className="py-2 px-3.5 border border-slate-200 text-slate-500 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-all cursor-pointer"
                  id="btn_cancel_new_wedding"
                >
                  បដិសេធ
                </button>
                <button 
                  type="submit"
                  className="py-2 px-5 bg-wedding-500 hover:bg-wedding-600 text-white rounded-lg text-xs font-semibold hover:shadow transition-all cursor-pointer"
                  id="btn_confirm_new_wedding"
                >
                  បង្កើតមង្គលការ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: ADMIN MANUALLY ADD GUEST */}
      {showManualAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-rose-100 shadow-2xl p-6 max-w-md w-full transform transition-all duration-300">
            <div className="flex items-center justify-between mb-4 border-b pb-3 border-slate-100">
              <h3 className="text-md font-bold text-slate-800 flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-wedding-500" />
                <span>បន្ថែមភ្ញៀវចូលរួមដោយផ្ទាល់</span>
              </h3>
              <button onClick={() => setShowManualAddModal(false)} className="text-slate-405 hover:text-slate-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualAddGuest} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ឈ្មោះភ្ញៀវ <span className="text-rose-500">*</span></label>
                  <input 
                    type="text" 
                    required
                    value={manualName}
                    onChange={(e) => setManualName(e.target.value)}
                    placeholder="ឈ្មោះភ្ញៀវការ" 
                    className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white"
                    id="inp_manual_name"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">លេខទូរស័ព្ភ <span className="text-rose-500">*</span></label>
                  <input 
                    type="tel" 
                    required
                    value={manualPhone}
                    onChange={(e) => setManualPhone(e.target.value)}
                    placeholder="បញ្ចូលលេខទូរស័ព្ទ" 
                    className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-wedding-400 focus:bg-white"
                    id="inp_manual_phone"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">រួមដំណើរ (នាក់)</label>
                  <input 
                    type="number" 
                    min="0"
                    value={manualCompanions}
                    onChange={(e) => setManualCompanions(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                    id="inp_manual_companions"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">ត្រូវជា...</label>
                  <select 
                    value={manualRelation}
                    onChange={(e) => setManualRelation(e.target.value)}
                    className="w-full text-xs py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-lg cursor-pointer"
                    id="inp_manual_relation"
                  >
                    <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ</option>
                    <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ</option>
                    <option value="មិត្តភក្តិ">មិត្តភក្តិ</option>
                    <option value="ផ្សេងៗ">ផ្សេងៗ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ថវិកាចងដៃ (USD)</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <DollarSign className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
                  </div>
                  <input 
                    type="number" 
                    min="0"
                    placeholder="0.00"
                    value={manualAmount}
                    onChange={(e) => setManualAmount(e.target.value)}
                    className="w-full text-xs font-bold py-2.5 pl-8 pr-3 bg-slate-50 border border-slate-200 rounded-lg text-emerald-600 focus:outline-none"
                    id="inp_manual_amount"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">ពរជ័យ/កំណត់សម្គាល់</label>
                <textarea 
                  rows={2}
                  value={manualNote}
                  onChange={(e) => setManualNote(e.target.value)}
                  placeholder="សូមជូនពរឱ្យមានសេចក្តីសុខ..."
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none"
                  id="inp_manual_note"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setShowManualAddModal(false)}
                  className="py-2 px-3.5 border border-slate-200 text-slate-500 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-all cursor-pointer"
                  id="btn_cancel_manual"
                >
                  បដិសេធ
                </button>
                <button 
                  type="submit"
                  className="py-2 px-5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold hover:shadow transition-all cursor-pointer"
                  id="btn_confirm_manual"
                >
                  បន្ថែមភ្ញៀវចូលរួម
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Styled Micro Copyright Footer */}
      <footer className="bg-white border-t border-slate-150 py-6 text-center text-[10px] text-slate-400 mt-auto shrink-0 select-none">
        <p className="font-sans">© {new Date().getFullYear()} រក្សាសិទ្ធិគ្រប់យ៉ាង - ប្រព័ន្ធគ្រប់គ្រងអាពាហ៍ពិពាហ៍បែបឌីជីថល</p>
        <p className="mt-1 font-sans text-slate-350">រៀបចំ និងរាយការណ៍ទិន្នន័យភ្ញៀវ បានយ៉ាងឆាប់រហ័ស ងាយស្រួល និងមានសុវត្ថិភាពខ្ពស់</p>
      </footer>
    </div>
  );
}
