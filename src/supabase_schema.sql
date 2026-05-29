-- ====================================================================
-- SB_WEDDING_REGISTRATION_SYSTEM: SUPABASE SQL DATABASE SCHEMA
-- រចនាសម្ព័ន្ធតារាងទិន្នន័យ Supabase multi-wedding registry database
-- ====================================================================
--
-- របៀបប្រើប្រាស់៖
-- ១. ចូលទៅកាន់ Supabase Dashboard (https://supabase.com) នៃគម្រោងរបស់អ្នក។
-- ២. ជ្រើសរើសយក "SQL Editor" ពីម៉ឺនុយខាងឆ្វេង។
-- ៣. បង្កើតសន្លឹកកិច្ចការថ្មីមួយ (New Query)។
-- ៤. ចម្លង (Copy) កូដ SQL ទាំងអស់ខាងក្រោមកាត់បញ្ចូល រួចចុច "Run"។
--
-- How to apply:
-- 1. Go to your Supabase Dashboard -> "SQL Editor".
-- 2. Click "New Query".
-- 3. Paste this entire script and click "Run".

-- --------------------------------------------------------------------
-- ១. សម្អាតតារាងចាស់ៗ (បើមាន) - Drop tables if they already exist
-- --------------------------------------------------------------------
DROP TABLE IF EXISTS guests;
DROP TABLE IF EXISTS weddings;
DROP TABLE IF EXISTS admins;


-- --------------------------------------------------------------------
-- ២. បង្កើតតារាង "admins" (គណនីគណៈកម្មការធំសម្រាប់គ្រប់គ្រងរួម)
-- --------------------------------------------------------------------
CREATE TABLE admins (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    username VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

COMMENT ON TABLE admins IS 'តារាងរក្សាទុកគណនីគ្រប់គ្រងធំ (Admin accounts)';


-- --------------------------------------------------------------------
-- ៣. បង្កើតតារាង "weddings" (កម្មវិធីអាពាហ៍ពិពាហ៍នីមួយៗ)
-- --------------------------------------------------------------------
CREATE TABLE weddings (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    title VARCHAR(255) NOT NULL,
    host_username VARCHAR(100) UNIQUE NOT NULL,
    host_password VARCHAR(100) NOT NULL,
    khqr_img_url TEXT DEFAULT 'https://i.ibb.co/ykYmsn3/khqr-mock.png',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

COMMENT ON TABLE weddings IS 'តារាងរក្សាទុកកម្មវិធីអាពាហ៍ពិពាហ៍ (Wedding reception events)';


-- --------------------------------------------------------------------
-- ៤. បង្កើតតារាង "guests" (បញ្ជីឈ្មោះភ្ញៀវដែលបានចុះឈ្មោះ)
-- --------------------------------------------------------------------
CREATE TABLE guests (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    wedding_id TEXT NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    companions INT DEFAULT 0 NOT NULL,
    relation_type VARCHAR(100) NOT NULL, -- 'ខាងកូនកំលោះ' | 'ខាងកូនក្រមុំ' | 'មិត្តភក្តិ' | 'ផ្សេងៗ'
    amount NUMERIC(10, 2) DEFAULT 0.00 NOT NULL,
    note TEXT DEFAULT '',
    status VARCHAR(50) DEFAULT 'pending' NOT NULL, -- 'pending' | 'approved'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

COMMENT ON TABLE guests IS 'តារាងរក្សាទុកបញ្ជីឈ្មោះភ្ញៀវចុះឈ្មោះ (Registered guests details)';

-- បង្កើតសន្ទស្សន៍ (Index) ដើម្បីបង្កើនល្បឿនស្វែងរក និងច្រោះព័ត៌មាន (Performance indexing)
CREATE INDEX idx_guests_wedding_id ON guests(wedding_id);
CREATE INDEX idx_guests_status ON guests(status);


-- --------------------------------------------------------------------
-- ៥. បញ្ចូលទិន្នន័យគំរូដំបូងបង្អស់ (Initial Seed Data Setup)
-- --------------------------------------------------------------------

-- ក. បញ្ចូលគណនី Admin ដំបូងបង្អស់សម្រាប់តេស្ត (Username: admin123 | Password: password123)
INSERT INTO admins (id, username, password)
VALUES ('adm-default-1', 'admin123', 'password123')
ON CONFLICT (username) DO NOTHING;

-- ខ. បញ្ចូលកម្មវិធីអាពាហ៍ពិពាហ៍គំរូ២ (Demo Weddings)
INSERT INTO weddings (id, title, host_username, host_password, khqr_img_url)
VALUES 
  (
    'w-demo-1', 
    'មង្គលការ បុត្រា & សុជាតា', 
    'botra_sochyata', 
    'wedding2026', 
    'https://i.ibb.co/ykYmsn3/khqr-mock.png'
  ),
  (
    'w-demo-2', 
    'មង្គលការ វឌ្ឍនៈ & ទេវី', 
    'vattanak_tevy', 
    'love2026', 
    'https://i.ibb.co/ykYmsn3/khqr-mock.png'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  host_username = EXCLUDED.host_username,
  host_password = EXCLUDED.host_password,
  khqr_img_url = EXCLUDED.khqr_img_url;

-- គ. បញ្ចូលបញ្ជីភ្ញៀវគំរូដំបូងៗដែលស្វ័យប្រវត្តិយោងទៅលើកម្មវិធីអាពាហ៍ពិពាហ៍គំរូទី១
INSERT INTO guests (id, wedding_id, name, phone, companions, relation_type, amount, note, status)
VALUES
  (
    'g-1', 
    'w-demo-1', 
    'ម៉ៅ សុភ័ក្ត្រ', 
    '012345678', 
    1, 
    'ខាងកូនកំលោះ', 
    50.00, 
    'ជ័យជោគជ័យ សិរីសួស្តី គូស្វាមីថ្មី! សូមឲ្យអ្នកទាំងពីរស្រឡាញ់គ្នាដល់ចាស់កោងខ្នង។', 
    'approved'
  ),
  (
    'g-2', 
    'w-demo-1', 
    'ជា ស៊ីណាត', 
    '098765432', 
    2, 
    'ខាងកូនក្រមុំ', 
    100.00, 
    'រីករាយថ្ងៃមង្គលការ! សូមឲ្យមានសុភមង្គលជារៀងរហូត បង្កើតបុត្រាបុត្រីឆាប់ៗ។', 
    'approved'
  ),
  (
    'g-3', 
    'w-demo-1', 
    'លឹម ហេង', 
    '011223344', 
    3, 
    'មិត្តភក្តិ', 
    120.00, 
    'ហេងហេង ក្នុងថ្ងៃមង្គលការសម្លាញ់ប្រុស! រាយការណ៍ខ្លួនមកផងកុំភ្លេចផឹកទឹកដោះគោ។', 
    'approved'
  ),
  (
    'g-4', 
    'w-demo-1', 
    'អ៊ុំ សុខា', 
    '077889900', 
    0, 
    'ផ្សេងៗ', 
    30.00, 
    'សិរីសួស្តី ជោគជ័យ វិបុលសុខគ្រប់ប្រការ!', 
    'pending'
  ),
  (
    'g-5', 
    'w-demo-1', 
    'ពៅ ចំរើន', 
    '015243546', 
    1, 
    'ខាងកូនកំលោះ', 
    40.00, 
    'សូមជូនពរមានសុភមង្គល និងសុខភាពល្អក្នុងជីវិតអាពាហ៍ពិពាហ៍ថ្មីនេះ!', 
    'pending'
  )
ON CONFLICT (id) DO NOTHING;


-- --------------------------------------------------------------------
-- ៦. សេចក្តីណែនាំអំពីសិទ្ធិចូលដំណើរការ (Row Level Security - RLS)
-- --------------------------------------------------------------------
-- ដើម្បីឲ្យកម្មវិធីទូរស័ព្ទ ឬវេបសាយ អាចទាក់ទងដោយផ្ទាល់ជាមួយ Supabase Client SDK បានយ៉ាងងាយស្រួល 
-- លោកអ្នកត្រូវដំណើរការកូដខាងក្រោមក្នុង Supabase SQL Editor ដើម្បីអនុញ្ញាតសិទ្ធិទូលំទូលាយ (Public Access Polices)
-- ឬបិទចោល RLS លើតារាងទាំងនោះ (ងាយស្រួលសម្រាប់ការអភិវឌ្ឍតេស្ត)៖

ALTER TABLE admins DISABLE ROW LEVEL SECURITY;
ALTER TABLE weddings DISABLE ROW LEVEL SECURITY;
ALTER TABLE guests DISABLE ROW LEVEL SECURITY;

-- ឬប្រសិនបើលោកអ្នកចង់បើក RLS ហើយបង្កើតគោលការណ៍អនុញ្ញាត (Policies) ៖
-- ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE weddings ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE guests ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "Allow public read/write on admins" ON admins FOR ALL TO public USING (true) WITH CHECK (true);
-- CREATE POLICY "Allow public read/write on weddings" ON weddings FOR ALL TO public USING (true) WITH CHECK (true);
-- CREATE POLICY "Allow public read/write on guests" ON guests FOR ALL TO public USING (true) WITH CHECK (true);
