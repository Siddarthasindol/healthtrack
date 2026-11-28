
-- ============================================
-- HealthTrack - Database Schema
-- Database: Supabase PostgreSQL
-- ============================================

-- 1. PATIENT PROFILES
CREATE TABLE IF NOT EXISTS public.patient_profiles (
    user_id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    patient_code TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,

    role TEXT NOT NULL
        CHECK (role IN ('patient', 'doctor')),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. SYMPTOM LOGS
CREATE TABLE IF NOT EXISTS public.symptom_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    patient_id UUID NOT NULL
        REFERENCES public.patient_profiles(user_id)
        ON DELETE CASCADE,

    symptom TEXT NOT NULL
        CHECK (LENGTH(TRIM(symptom)) BETWEEN 1 AND 200),

    severity INTEGER NOT NULL
        CHECK (severity BETWEEN 1 AND 10),

    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. DOCTOR-PATIENT ACCESS
CREATE TABLE IF NOT EXISTS public.doctor_patient_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    doctor_id UUID NOT NULL
        REFERENCES public.patient_profiles(user_id)
        ON DELETE CASCADE,

    patient_id UUID NOT NULL
        REFERENCES public.patient_profiles(user_id)
        ON DELETE CASCADE,

    granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    UNIQUE (doctor_id, patient_id),
    CHECK (doctor_id <> patient_id)
);

-- 4. INDEX FOR FASTER PATIENT SYMPTOM RETRIEVAL
CREATE INDEX IF NOT EXISTS idx_symptom_logs_patient_date
ON public.symptom_logs(patient_id, recorded_at ASC);

-- 5. ENABLE ROW LEVEL SECURITY
ALTER TABLE public.patient_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.symptom_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_patient_access ENABLE ROW LEVEL SECURITY;

-- 6. PATIENT PROFILE POLICIES
DROP POLICY IF EXISTS "Users can view own profile"
ON public.patient_profiles;

CREATE POLICY "Users can view own profile"
ON public.patient_profiles
FOR SELECT TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Users can create patient profile"
ON public.patient_profiles;

CREATE POLICY "Users can create patient profile"
ON public.patient_profiles
FOR INSERT TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND role = 'patient'
);

-- 7. SYMPTOM LOG POLICIES
DROP POLICY IF EXISTS "Patients and authorized doctors can view logs"
ON public.symptom_logs;

CREATE POLICY "Patients and authorized doctors can view logs"
ON public.symptom_logs
FOR SELECT TO authenticated
USING (
    patient_id = auth.uid()
    OR EXISTS (
        SELECT 1
        FROM public.doctor_patient_access AS access
        WHERE access.patient_id = symptom_logs.patient_id
        AND access.doctor_id = auth.uid()
    )
);

DROP POLICY IF EXISTS "Patients can add own symptom logs"
ON public.symptom_logs;

CREATE POLICY "Patients can add own symptom logs"
ON public.symptom_logs
FOR INSERT TO authenticated
WITH CHECK (patient_id = auth.uid());

-- 8. DOCTOR-PATIENT ACCESS POLICIES
DROP POLICY IF EXISTS "Users can view relevant access permissions"
ON public.doctor_patient_access;

CREATE POLICY "Users can view relevant access permissions"
ON public.doctor_patient_access
FOR SELECT TO authenticated
USING (
    patient_id = auth.uid()
    OR doctor_id = auth.uid()
);

DROP POLICY IF EXISTS "Patients can revoke doctor access"
ON public.doctor_patient_access;

CREATE POLICY "Patients can revoke doctor access"
ON public.doctor_patient_access
FOR DELETE TO authenticated
USING (patient_id = auth.uid());

-- 9. AUTOMATIC PATIENT PROFILE CREATION
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.patient_profiles (
        user_id,
        patient_code,
        full_name,
        role
    )
    VALUES (
        NEW.id,
        'PT-' || UPPER(
            SUBSTRING(
                REPLACE(NEW.id::TEXT, '-', ''),
                1,
                8
            )
        ),
        COALESCE(
            NEW.raw_user_meta_data ->> 'full_name',
            'Patient'
        ),
        'patient'
    );

    RETURN NEW;
END;
$$;

-- 10. AUTH USER REGISTRATION TRIGGER
DROP TRIGGER IF EXISTS on_auth_user_created
ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();
