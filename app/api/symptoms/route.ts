
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { validateSymptom } from "@/lib/symptomValidation";

// POST: Add a new symptom
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // Check whether the user is logged in
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // Read request body
    const body = await request.json();

    const { symptom, severity } = body;

    // Validate input using reusable validation function
    const validationError = validateSymptom(symptom, severity);

    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }

    // Save symptom to Supabase
    const { data, error } = await supabase
      .from("symptom_logs")
      .insert({
        patient_id: user.id,
        symptom: symptom.trim(),
        severity,
      })
      .select()
      .single();

    if (error) {
      console.error("Symptom insert error:", error.message);

      return NextResponse.json(
        { error: "Unable to save symptom." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Symptom recorded successfully.",
        data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/symptoms error:", error);

    return NextResponse.json(
      { error: "Invalid request or server error." },
      { status: 500 }
    );
  }
}

// GET: Retrieve symptom history
export async function GET() {
  try {
    const supabase = await createClient();

    // Verify logged-in user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // Fetch records belonging to the logged-in patient
    const { data, error } = await supabase
      .from("symptom_logs")
      .select("*")
      .eq("patient_id", user.id)
      .order("recorded_at", { ascending: true });

    if (error) {
      console.error("Symptom fetch error:", error.message);

      return NextResponse.json(
        { error: "Unable to fetch symptom history." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Symptom history fetched successfully.",
        data,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/symptoms error:", error);

    return NextResponse.json(
      { error: "Server error while fetching symptoms." },
      { status: 500 }
    );
  }
}
