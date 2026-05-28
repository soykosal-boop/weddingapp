-- 1. Create Admins Table
CREATE TABLE IF NOT EXISTS public.admins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed default admin account
INSERT INTO public.admins (username, password)
VALUES ('admin123', 'password123')
ON CONFLICT (username) DO NOTHING;

-- 2. Create Weddings Table
CREATE TABLE IF NOT EXISTS public.weddings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    host_username TEXT UNIQUE NOT NULL,
    host_password TEXT NOT NULL,
    khqr_img_url TEXT, -- ImgBB KHQR Link
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed a default wedding event
INSERT INTO public.weddings (title, host_username, host_password, khqr_img_url)
VALUES (
    'មង្គលការ លីណា & សុខា', 
    'lina_sokha', 
    'wedding2026', 
    'https://i.ibb.co/ykYmsn3/khqr-mock.png'
)
ON CONFLICT (host_username) DO NOTHING;

-- 3. Create Guests Table
CREATE TABLE IF NOT EXISTS public.guests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    wedding_id UUID REFERENCES public.weddings(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    companions INTEGER DEFAULT 0 NOT NULL,
    relation_type TEXT NOT NULL, -- ខាងកូនកំលោះ, ខាងកូនក្រមុំ, មិត្តភក្តិ, ផ្សេងៗ
    amount NUMERIC DEFAULT 0.00 NOT NULL,
    note TEXT,
    status TEXT DEFAULT 'pending' NOT NULL, -- pending, approved
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security (RLS)
ALTER TABLE public.admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weddings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guests ENABLE ROW LEVEL SECURITY;

-- Setup Public Access Policies for Prototype Implementation
CREATE POLICY "Allow public read/write access for admins" 
ON public.admins FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read/write access for weddings" 
ON public.weddings FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Allow public read/write access for guests" 
ON public.guests FOR ALL USING (true) WITH CHECK (true);
