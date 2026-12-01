import type { GuideParameter, GuideTest } from "./reference-guide-tests";

/**
 * Report formats supplied by the lab (24 Nov 2026), matched by Test Master code. Wording, units, intervals and
 * notes are the lab's. Kit- or laboratory-specific intervals carry no min/max, so those results are not auto-flagged.
 */

const p = (id: string, name: string, unit: string, referenceRange: string, extra: Partial<GuideParameter> = {}): GuideParameter => ({
  id,
  name,
  unit,
  referenceRange,
  ...extra,
});

const NEG_POS = ["Negative", "Positive"];
const PRESENT_ABSENT = ["Absent", "Present"];
const DST_RESULT = ["Susceptible", "Resistant", "Indeterminate", "Not Tested"];
const URINE_VOLUME = (id: string) => p(id, "24-Hour Urine Volume", "mL/24 hours", "800 - 2,000", { min: 800, max: 2000 });

const AFB_GRADING_TABLE = {
  headers: ["Microscopic Observation", "Reported Grade", "Clinical Interpretation"],
  rows: [
    ["No AFB observed in 100 fields", "Negative", "No acid-fast bacilli observed in the examined smear"],
    ["1-9 AFB per 100 fields", "Scanty (report exact number)", "Very low number of acid-fast bacilli detected"],
    ["10-99 AFB per 100 fields", "1+", "Low bacillary burden"],
    ["1-10 AFB per field in at least 50 fields", "2+", "Moderate bacillary burden"],
    ["More than 10 AFB per field in at least 20 fields", "3+", "High bacillary burden"],
  ],
};

const ADA_INTERPRETATION = (id: string) => p(id, "Interpretation", "", "Normal", { options: ["Normal", "Elevated"] });

export const LAB_FORMAT_TESTS: readonly GuideTest[] = [
  {
    codes: ["BC265", "ELISA-AMH"],
    name: "ANTI-MULLERIAN HORMONE (AMH) - FERTILITY ASSESSMENT",
    department: "Immunology",
    sampleType: "Serum",
    parameters: [p("amh", "Anti-Müllerian Hormone (AMH)", "ng/mL", "Age group 20 - 45 Years: see interpretation table")],
    interpretations: [
      {
        heading: "AMH Level - Interpretation & Fertility Assessment",
        content: "",
        table: {
          headers: ["AMH Level (ng/mL)", "Fertility Categorization", "Anticipated AFC", "Anticipated FSH (Day 3)", "Anticipated Response to IVF / COH"],
          rows: [
            ["Below 0.3", "Very Low", "Below 4", "Above 20", "Negligible / Poor"],
            ["0.3 - 2.19", "Low", "4 - 10", "Usually 16 - 20", "Reduced"],
            ["2.19 - 4.0", "Satisfactory", "11 - 25", "Within reference range or approx. 11 - 15", "Normal / Expected"],
            ["Above 4.0", "Optimal", "Up to 30 and above", "Within reference range; often 10 - 15 or above 15", "Possibly Excessive"],
          ],
        },
      },
      {
        heading: "Clinical Interpretation",
        content:
          "AMH (Anti-Müllerian Hormone) is a marker used to assess ovarian reserve. AMH levels may help estimate the ovarian response to controlled ovarian stimulation (COH) during an IVF cycle.\nAMH levels should be correlated with the patient's age, clinical history, ultrasound findings (AFC), and other hormonal investigations.",
      },
    ],
    remarks: [
      "The above values represent suggested clinical categories and anticipated responses. They are not definitive diagnostic criteria. Final interpretation should be made by the treating clinician.",
    ],
  },
  {
    // No fixed master code: any AFB / acid-fast test whose name mentions sputum.
    codes: [],
    nameMatch: /\b(afb|acid[\s-]*fast)\b.*\bsputum\b|\bsputum\b.*\b(afb|acid[\s-]*fast)\b/i,
    name: "AFB (ACID-FAST BACILLI) - SPUTUM MICROSCOPY",
    department: "Microbiology",
    sampleType: "Sputum",
    parameters: [
      p("afb_sp_specimen", "Specimen Type", "", "Sputum", { options: ["Sputum"] }),
      p("afb_sp_stain", "Staining Method", "", "—", { options: ["Ziehl-Neelsen (ZN)"] }),
      p("afb_sp_smear", "AFB Smear Examination", "", "Negative", { options: NEG_POS }),
      p("afb_sp_count", "AFB Count", "AFB / 100 fields", "0 AFB"),
      p("afb_sp_grade", "AFB Grading", "Grade", "Negative", { options: ["Negative", "Scanty", "1+", "2+", "3+"] }),
    ],
    interpretations: [
      {
        heading: "AFB Grading Reference",
        content: "",
        table: { headers: AFB_GRADING_TABLE.headers.slice(0, 2), rows: AFB_GRADING_TABLE.rows.map((row) => [row[0].replace(" per 100 fields", " in 100 fields"), row[1]]) },
      },
      {
        heading: "Pathological Notes",
        content:
          "Negative Result: No acid-fast bacilli observed in the examined smear. A negative result does not exclude tuberculosis, particularly in patients with low bacillary loads.\nPositive Result: Detection of acid-fast bacilli indicates the presence of acid-fast organisms. Further molecular identification is recommended to differentiate Mycobacterium tuberculosis from non-tuberculous mycobacteria.\nClinical Correlation: Correlate with clinical findings, chest imaging and molecular investigations such as CBNAAT / Truenat. Mycobacterial culture may be advised where indicated.",
      },
    ],
    remarks: [
      "AFB microscopy is a qualitative/semi-quantitative test. Biological reference interval is generally reported as No AFB seen. The grading system should follow the laboratory's validated SOP.",
    ],
  },
  {
    codes: ["MB032"],
    name: "AFB (ACID-FAST BACILLI) - ZIEHL-NEELSEN STAIN",
    department: "Microbiology",
    sampleType: "Sputum / Pus / Body Fluid / Tissue",
    method: "Ziehl-Neelsen (ZN) Staining",
    parameters: [
      p("afb_specimen", "Specimen Type", "", "As per specimen submitted", { options: ["Sputum", "Pus", "Body Fluid", "Tissue"] }),
      p("afb_smear", "AFB Smear Examination", "", "No AFB seen", { options: NEG_POS }),
      p("afb_count", "AFB Count", "AFB / 100 fields", "0 AFB"),
      p("afb_grade", "AFB Grading", "Grade", "Negative", { options: ["Negative", "Scanty", "1+", "2+", "3+"] }),
    ],
    interpretations: [
      { heading: "Microscopic Grading & Clinical Interpretation", content: "", table: AFB_GRADING_TABLE },
      {
        heading: "Pathological Notes",
        content:
          "Negative: No acid-fast bacilli observed in the examined smear. A negative result does not exclude tuberculosis, particularly in paucibacillary disease.\nPositive: Acid-fast bacilli detected in the examined specimen. Findings may indicate mycobacterial infection.\nScanty: A small number of acid-fast bacilli observed. The exact number should be documented.\nClinical Correlation: Correlate with clinical findings, radiological examination and molecular investigations such as CBNAAT / Truenat. Mycobacterial culture may be recommended where indicated.",
      },
    ],
    remarks: [
      "Ziehl-Neelsen staining identifies acid-fast organisms but does not specifically differentiate Mycobacterium tuberculosis from non-tuberculous mycobacteria.",
    ],
  },
  {
    codes: ["BC264", "BC368", "ELISA-VITD"],
    name: "VITAMIN D, 25-HYDROXY (25-OH VITAMIN D)",
    department: "Immunology",
    sampleType: "Serum",
    parameters: [p("vit_d25", "25-Hydroxy Vitamin D (Total)", "ng/mL", "30 - 100", { min: 30, max: 100 })],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "",
        table: {
          headers: ["Observed Value (ng/mL)", "Interpretation"],
          rows: [
            ["Below 10", "Severe Vitamin D Deficiency"],
            ["10 - 19", "Vitamin D Deficiency"],
            ["20 - 29", "Vitamin D Insufficiency"],
            ["30 - 100", "Vitamin D Sufficient"],
            ["Above 100", "Potentially Excessive"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Vitamin D Deficiency: Low levels may be associated with inadequate sunlight exposure, nutritional deficiency, malabsorption and certain chronic disorders.\nVitamin D Insufficiency: May indicate suboptimal vitamin D status and requires correlation with clinical findings.\nVitamin D Sufficiency: Levels are generally adequate for bone and calcium metabolism in most individuals.\nElevated Vitamin D: Excessively high concentrations may be associated with vitamin D toxicity and hypercalcemia.\nClinical Correlation: Interpret results along with serum calcium, phosphorus, alkaline phosphatase and parathyroid hormone (PTH), wherever clinically indicated.",
      },
    ],
    remarks: [
      "Reference intervals and clinical decision limits may vary according to laboratory method, assay manufacturer and clinical guidelines. The above categories should be validated by the laboratory pathologist.",
    ],
  },
  {
    codes: ["P106"],
    name: "TORCH-8 PROFILE (IgG & IgM)",
    department: "Serology",
    sampleType: "Serum",
    parameters: [
      p("toxo_igg", "Toxoplasma gondii IgG", "IU/mL", "As per kit-specific cutoff"),
      p("toxo_igm", "Toxoplasma gondii IgM", "Index / AU/mL", "As per kit-specific cutoff"),
      p("rubella_igg", "Rubella Virus IgG", "IU/mL", "As per kit-specific cutoff"),
      p("rubella_igm", "Rubella Virus IgM", "Index / AU/mL", "As per kit-specific cutoff"),
      p("cmv_igg", "Cytomegalovirus (CMV) IgG", "AU/mL", "As per kit-specific cutoff"),
      p("cmv_igm", "Cytomegalovirus (CMV) IgM", "Index / AU/mL", "As per kit-specific cutoff"),
      p("hsv1_igg", "Herpes Simplex Virus (HSV-1) IgG", "Index / AU/mL", "As per kit-specific cutoff"),
      p("hsv1_igm", "Herpes Simplex Virus (HSV-1) IgM", "Index / AU/mL", "As per kit-specific cutoff"),
      p("hsv2_igg", "Herpes Simplex Virus (HSV-2) IgG", "Index / AU/mL", "As per kit-specific cutoff"),
      p("hsv2_igm", "Herpes Simplex Virus (HSV-2) IgM", "Index / AU/mL", "As per kit-specific cutoff"),
    ],
    interpretations: [
      {
        heading: "Pathological Notes",
        content:
          "1. IgG antibodies generally indicate previous exposure or established immunity, depending on the organism.\n2. IgM antibodies may be associated with recent infection but can persist or produce false-positive results.\n3. Positive IgM results should be correlated with clinical findings and confirmed using appropriate supplementary tests.\n4. In pregnancy, interpretation should be performed carefully with obstetric and clinical correlation.\n5. Toxoplasma and CMV IgG avidity testing may help distinguish recent from past infection in selected cases.\n6. HSV IgM testing has limited clinical utility and is not recommended for diagnosing recent HSV infection.",
      },
    ],
    remarks: [
      "Clinical Correlation: Results should be interpreted alongside pregnancy status, gestational age, clinical history and relevant confirmatory investigations.",
    ],
  },
  {
    codes: ["ES021"],
    name: "ANTINUCLEAR ANTIBODY (ANA / ANF) - ELISA",
    department: "Immunology",
    sampleType: "Serum",
    method: "ELISA",
    parameters: [p("ana_elisa", "Antinuclear Antibody (ANA / ANF) - Total", "IU/mL / Index", "As per kit-specific cutoff", { options: ["Negative", "Equivocal", "Positive"] })],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "Numerical cutoffs must be taken from the specific ELISA kit insert. They are not universal.",
        table: {
          headers: ["Observed Value", "Interpretation"],
          rows: [
            ["Below assay cutoff", "Negative / Non-Reactive"],
            ["Within equivocal range", "Equivocal / Borderline"],
            ["Above assay cutoff", "Positive / Reactive"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Negative Result: No significant ANA reactivity detected by the applied ELISA method. A negative result does not completely exclude autoimmune connective tissue disorders.\nPositive Result: ANA reactivity may be associated with systemic autoimmune diseases, including systemic lupus erythematosus (SLE), Sjögren syndrome, systemic sclerosis and mixed connective tissue disease.\nEquivocal Result: Borderline reactivity may require repeat testing or further investigation depending on clinical findings.\nClinical Correlation: Positive ANA results should be correlated with clinical presentation and other investigations, such as Anti-dsDNA antibodies, ENA profile, Anti-Sm antibodies, Complement C3 and C4, ESR and CRP.",
      },
    ],
    remarks: [
      "ANA ELISA detects antibodies against the antigens included in the assay. It is not equivalent to ANA by indirect immunofluorescence (IIF) on HEp-2 cells, which can additionally provide a fluorescence pattern and titre.",
    ],
  },
  {
    codes: ["ES168"],
    name: "RHEUMATOID FACTOR (RA FACTOR) - QUANTITATIVE",
    department: "Biochemistry / Immunology",
    sampleType: "Serum",
    method: "Immunoturbidimetry / Latex-enhanced Immunoassay",
    parameters: [p("rf_quant", "Rheumatoid Factor (RF) - Quantitative", "IU/mL", "Less than 14", { max: 14 })],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "Illustrative categories; the assay manufacturer's validated reference interval and decision limits apply.",
        table: {
          headers: ["Observed Value", "Interpretation"],
          rows: [
            ["Below 14 IU/mL", "Negative / Within Reference Range"],
            ["14 - 20 IU/mL", "Borderline / Mildly Elevated"],
            ["Above 20 IU/mL", "Positive / Elevated"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Negative Result: RF levels are within the laboratory reference interval. A negative result does not completely exclude rheumatoid arthritis.\nElevated Result: Increased RF levels may be associated with rheumatoid arthritis and other autoimmune or inflammatory conditions.\nClinical Significance: Elevated rheumatoid factor may also be observed in Sjögren syndrome, chronic infections, certain liver diseases and some healthy individuals, particularly older adults.\nClinical Correlation: Interpret results along with Anti-CCP antibodies, ESR, CRP and ANA.",
      },
    ],
    remarks: [
      "Rheumatoid factor is not specific for rheumatoid arthritis. Diagnosis should be based on clinical assessment and relevant laboratory findings.",
    ],
  },
  {
    codes: ["BC302"],
    name: "BETA-D-GLUCAN (1,3-β-D-GLUCAN) ASSAY",
    department: "Microbiology / Serology",
    sampleType: "Serum",
    method: "Fungitell Assay / Colorimetric Kinetic Assay",
    parameters: [p("bdg", "Beta-D-Glucan (1,3-β-D-Glucan)", "pg/mL", "Below 60", { max: 60 })],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "The following categories apply to the Fungitell assay. Other assay platforms may have different cutoffs.",
        table: {
          headers: ["Observed Value (pg/mL)", "Interpretation", "Clinical Significance"],
          rows: [
            ["Below 60", "Negative", "No significant elevation of circulating Beta-D-Glucan detected"],
            ["60 - 79", "Indeterminate", "Borderline result; repeat testing may be considered"],
            ["80 or above", "Positive", "May indicate invasive fungal infection"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Negative Result: Beta-D-Glucan concentration is below the assay's positive cutoff. A negative result does not completely exclude invasive fungal infection.\nIndeterminate Result: Borderline concentration detected. Repeat testing and clinical correlation are recommended.\nPositive Result: Elevated Beta-D-Glucan may be associated with invasive fungal infections, including candidiasis, aspergillosis and Pneumocystis jirovecii pneumonia.\nClinical Correlation: Interpret results along with clinical findings, imaging, fungal culture, blood culture and other relevant fungal investigations.",
      },
    ],
    remarks: [
      "Beta-D-Glucan is a pan-fungal biomarker and does not identify a specific fungal organism.",
      "False-positive results may occur due to certain medications, blood products, dialysis-related factors and specimen contamination.",
      "Some fungal infections, particularly cryptococcosis and mucormycosis, may not produce elevated Beta-D-Glucan levels.",
    ],
  },
  {
    codes: ["HP006"],
    name: "BIOPSY - SMALL SPECIMEN (<2 CM)",
    department: "Histopathology",
    sampleType: "Tissue",
    parameters: [
      p("bx_type", "Specimen Type", "", "As per requisition"),
      p("bx_site", "Anatomical Site / Organ", "", "As per requisition"),
      p("bx_pieces", "Number of Tissue Pieces", "Number", "As received"),
      p("bx_size", "Specimen Size (Aggregate)", "cm", "Not applicable"),
      p("bx_largest", "Largest Tissue Fragment", "cm", "Not applicable"),
      p("bx_colour", "Specimen Colour", "", "Not applicable"),
      p("bx_consistency", "Specimen Consistency", "", "Not applicable"),
      p("bx_gross", "Gross Appearance", "", "Not applicable"),
      p("bx_adequacy", "Tissue Adequacy", "", "Adequate for examination"),
      p("bx_architecture", "Tissue Architecture", "", "No universal reference interval"),
      p("bx_epithelial", "Epithelial Changes", "", "No significant abnormality"),
      p("bx_stromal", "Stromal Changes", "", "No significant abnormality"),
      p("bx_inflammatory", "Inflammatory Infiltrate", "", "Absent / Within expected limits"),
      p("bx_necrosis", "Necrosis", "", "Absent", { options: PRESENT_ABSENT }),
      p("bx_granuloma", "Granuloma", "", "Absent", { options: PRESENT_ABSENT }),
      p("bx_dysplasia", "Dysplasia", "", "Absent", { options: PRESENT_ABSENT }),
      p("bx_malignancy", "Malignancy", "", "Absent", { options: PRESENT_ABSENT }),
      p("bx_margins", "Surgical Margins (if applicable)", "", "Negative for lesion"),
      p("bx_diagnosis", "Final Histopathological Diagnosis", "", "No universal reference interval"),
    ],
    remarks: [
      "Histopathology findings are interpreted according to tissue type, anatomical site and clinical history. Biological reference intervals are not applicable to most histopathological parameters.",
    ],
  },
  {
    codes: ["ES001"],
    name: "17-ALPHA-HYDROXY PROGESTERONE (17-OHP)",
    department: "Biochemistry / Hormonal Assay",
    sampleType: "Serum",
    method: "CLIA / ECLIA / ELISA",
    parameters: [
      p("ohp17", "17-OH Progesterone (17-OHP)", "ng/mL", "", {
        sexRanges: {
          male: { text: "0.50 - 2.10", min: 0.5, max: 2.1 },
          female: { text: "Follicular phase: 0.20 - 1.30\nLuteal phase: 0.20 - 4.00\nMid-cycle / Postmenopausal: Laboratory-specific" },
        },
      }),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "Indicative reference ranges for adults; actual ranges vary by laboratory, assay and menstrual-cycle phase.",
        table: {
          headers: ["Observed Value / Status", "Interpretation"],
          rows: [
            ["Within laboratory reference range", "Normal"],
            ["Above reference range", "Elevated 17-OHP"],
            ["Significantly elevated", "May suggest congenital adrenal hyperplasia (CAH)"],
            ["Borderline elevation", "Further evaluation may be required"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "• 17-OH Progesterone is an intermediate steroid hormone involved in cortisol and androgen synthesis.\n• Increased levels may be associated with congenital adrenal hyperplasia (CAH), particularly 21-hydroxylase deficiency.\n• Testing is commonly used in the evaluation of suspected CAH and adrenal steroid disorders.\n• In females, elevated levels may also require evaluation in the context of menstrual irregularities and hyperandrogenism.\n• For reliable interpretation, sample collection in females is generally preferred during the early morning and follicular phase.\n• Borderline results may require an ACTH stimulation test as advised by the clinician.",
      },
    ],
    remarks: ["Reference values are indicative only, not universal reference intervals; the laboratory's validated, assay-specific intervals apply."],
  },
  {
    codes: ["BC206"],
    name: "5-ALPHA DHT (DIHYDROTESTOSTERONE)",
    department: "Biochemistry / Hormonal Assay",
    sampleType: "Serum",
    method: "CLIA / ELISA / LC-MS/MS",
    parameters: [
      p("dht", "Dihydrotestosterone (DHT)", "pg/mL", "", {
        sexRanges: { male: { text: "143 - 842", min: 143, max: 842 }, female: { text: "24 - 368", min: 24, max: 368 } },
      }),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "",
        table: {
          headers: ["Observed Value", "Interpretation"],
          rows: [
            ["Below reference range", "Low DHT level"],
            ["Within reference range", "Normal DHT level"],
            ["Above reference range", "Elevated DHT level"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Low DHT: May be observed in conditions involving reduced androgen production or 5-alpha-reductase enzyme deficiency.\nHigh DHT: May be associated with androgen excess, acne, hirsutism and androgen-related hair loss.\nClinical Correlation: Interpret results along with total testosterone, free testosterone, SHBG, LH, FSH and other relevant hormonal investigations.",
      },
    ],
    remarks: [
      "DHT levels vary according to age, sex and hormonal status.",
      "Results differ between CLIA, ELISA and LC-MS/MS methods. LC-MS/MS is generally preferred for accurate measurement, particularly at low concentrations.",
      "Clinical diagnosis should not be based on DHT results alone.",
    ],
  },
  {
    codes: ["HM001"],
    name: "17-KETOSTEROIDS (17-KS) - 24 HOURS URINE",
    department: "Biochemistry / Clinical Pathology",
    sampleType: "24-Hour Urine",
    method: "Colorimetric Method (Zimmermann Reaction)",
    parameters: [
      p("ks17", "17-Ketosteroids (17-KS)", "mg/24 hours", "", {
        sexRanges: { male: { text: "8 - 20", min: 8, max: 20 }, female: { text: "6 - 15", min: 6, max: 15 } },
      }),
      URINE_VOLUME("ks17_volume"),
      p("ks17_creatinine", "Urinary Creatinine (if measured)", "mg/24 hours", "Age- and sex-specific"),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "Indicative adult reference intervals: Adult Male 8 - 20, Adult Female 6 - 15 mg/24 hours; children and elderly patients age-specific. Ranges vary according to laboratory method and population.",
        table: {
          headers: ["Observed Value", "Interpretation"],
          rows: [
            ["Within reference range", "Normal urinary 17-ketosteroid excretion"],
            ["Below reference range", "Decreased 17-KS excretion"],
            ["Above reference range", "Increased 17-KS excretion"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Low 17-Ketosteroids: May be observed in adrenal insufficiency, hypogonadism or reduced androgen production.\nHigh 17-Ketosteroids: May be associated with adrenal hyperplasia, adrenal androgen-producing tumours or other disorders involving increased steroid production.\nClinical Correlation: Interpret results along with clinical findings, serum cortisol, ACTH, DHEA-S, testosterone and other relevant hormonal investigations.",
      },
    ],
    remarks: [
      "17-Ketosteroids represent urinary metabolites of adrenal and gonadal androgens. The test is relatively nonspecific; DHEA-S, testosterone and steroid profiling may provide more specific information.",
      "Complete 24-hour urine collection is essential for reliable results. Certain medications may interfere with the test.",
    ],
  },
  {
    codes: ["HM002"],
    name: "AMINOLEVULINIC ACID (5-ALA) - URINE",
    department: "Biochemistry / Clinical Pathology",
    sampleType: "Random Urine / 24-Hour Urine",
    method: "HPLC / LC-MS/MS / Colorimetric Method",
    parameters: [
      p("ala5", "Aminolevulinic Acid (5-ALA) - Urine", "mg/L", "Laboratory-specific"),
      { ...URINE_VOLUME("ala5_volume"), name: "24-Hour Urine Volume (if applicable)" },
      p("ala5_creatinine", "Urinary Creatinine (if applicable)", "mg/dL", "Laboratory-specific"),
      p("ala5_ratio", "Aminolevulinic Acid / Creatinine Ratio (if applicable)", "mg/g creatinine", "Laboratory-specific"),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "",
        table: {
          headers: ["Observed Result", "Interpretation"],
          rows: [
            ["Within reference range", "Normal urinary 5-ALA excretion"],
            ["Below reference range", "Usually no specific clinical significance"],
            ["Above reference range", "Increased urinary 5-ALA excretion"],
            ["Markedly elevated", "May indicate a disorder of heme synthesis, including acute hepatic porphyria"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Elevated Result: Increased urinary 5-ALA may be associated with acute hepatic porphyrias, lead poisoning and certain disorders of heme biosynthesis.\nClinical Correlation: Interpret results along with urinary porphobilinogen (PBG), blood lead level, clinical symptoms and other relevant investigations.",
      },
    ],
    remarks: [
      "Increased 5-ALA alone is not sufficient to establish a diagnosis of porphyria.",
      "Urine specimens should be protected from light. Results may vary according to specimen type, analytical method and urine concentration; creatinine-normalized results may be useful for random urine specimens.",
    ],
  },
  {
    codes: ["HM005"],
    name: "ABSOLUTE LYMPHOCYTE COUNT (ALC)",
    department: "Haematology",
    sampleType: "EDTA Whole Blood",
    method: "Automated Cell Counter / Flow Cytometry",
    parameters: [p("alc", "Absolute Lymphocyte Count (ALC)", "Cells/µL", "1,000 - 4,000", { min: 1000, max: 4000 })],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "",
        table: {
          headers: ["Observed Value (Cells/µL)", "Interpretation"],
          rows: [
            ["Below 1,000", "Lymphopenia"],
            ["1,000 - 4,000", "Within reference range"],
            ["Above 4,000", "Lymphocytosis"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Low ALC (Lymphopenia): Reduced lymphocyte count may occur in certain viral infections, immunodeficiency conditions, autoimmune disorders, corticosteroid therapy and bone marrow disorders.\nHigh ALC (Lymphocytosis): Increased lymphocyte count may be observed in viral infections, chronic infections and certain haematological malignancies.\nClinical Correlation: Interpret results along with total WBC count, differential leukocyte count, haemoglobin, platelet count and peripheral blood smear findings.",
      },
    ],
    remarks: [
      "ALC = Total WBC Count × Lymphocyte Percentage ÷ 100.",
      "Reference intervals vary with age, particularly in infants and children. Persistent or unexplained abnormalities may require further haematological evaluation.",
    ],
  },
  {
    codes: ["BC571"],
    name: "5-HYDROXYINDOLEACETIC ACID (5-HIAA) - 24 HOURS URINE",
    department: "Biochemistry / Clinical Pathology",
    sampleType: "24-Hour Urine",
    method: "HPLC / LC-MS/MS / Colorimetric Method",
    parameters: [
      p("hiaa5", "5-Hydroxyindoleacetic Acid (5-HIAA)", "mg/24 hours", "2 - 9", { min: 2, max: 9 }),
      URINE_VOLUME("hiaa5_volume"),
      p("hiaa5_creatinine", "Urinary Creatinine (if measured)", "mg/24 hours", "Age- and sex-specific"),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "",
        table: {
          headers: ["Observed Value (mg/24 hours)", "Interpretation"],
          rows: [
            ["Below 2", "Below reference range"],
            ["2 - 9", "Within reference range"],
            ["Above 9", "Elevated 5-HIAA"],
            ["Markedly elevated", "May suggest increased serotonin metabolism"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Elevated Result: Increased urinary 5-HIAA may be associated with serotonin-producing neuroendocrine tumours, particularly carcinoid tumours.\nClinical Correlation: Interpret results along with clinical symptoms such as flushing, diarrhoea, wheezing and abdominal discomfort. Correlate with imaging and other relevant investigations.",
      },
    ],
    remarks: [
      "Certain foods (bananas, pineapple, avocado, kiwi, walnuts) and medications may interfere with results; dietary and medication restrictions should follow the laboratory's instructions.",
      "Complete 24-hour urine collection is essential for reliable results.",
    ],
  },
  {
    codes: ["BC207"],
    name: "ACETYLCHOLINE RECEPTOR ANTIBODIES (MYASTHENIA GRAVIS)",
    department: "Immunology / Serology",
    sampleType: "Serum",
    method: "ELISA / Radioimmunoprecipitation Assay (RIA)",
    parameters: [
      p("achr_binding", "Acetylcholine Receptor (AChR) Binding Antibodies", "nmol/L", "≤ 0.40", { max: 0.4 }),
      p("achr_blocking", "AChR Blocking Antibodies (if tested)", "%", "Assay-specific"),
      p("achr_modulating", "AChR Modulating Antibodies (if tested)", "%", "Assay-specific"),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "Indicative categories for AChR binding antibodies; confirm the cutoff with the performing laboratory.",
        table: {
          headers: ["Observed Value (nmol/L)", "Interpretation"],
          rows: [
            ["≤ 0.40", "Negative"],
            ["Above 0.40", "Positive"],
          ],
        },
      },
      {
        heading: "Pathological Notes",
        content:
          "Negative Result: A negative AChR antibody result does not exclude myasthenia gravis. Some patients, particularly those with ocular or seronegative disease, may not have detectable AChR antibodies.\nPositive Result: A positive AChR antibody result strongly supports autoimmune myasthenia gravis when consistent with clinical findings.\nClinical Correlation: Interpret results along with muscle weakness pattern, fatigability, repetitive nerve stimulation, single-fiber electromyography and other relevant investigations.\nAdditional Investigations: MuSK antibodies; LRP4 antibodies, thyroid function tests and chest imaging for thymic abnormalities, where clinically indicated.",
      },
    ],
    remarks: [
      "Binding, blocking and modulating antibodies are different test components and have separate reporting criteria. Reference limits vary according to assay platform and manufacturer.",
      "Antibody levels should not be used alone to assess disease severity.",
    ],
  },
  {
    codes: ["MB030"],
    name: "AFB DRUG SUSCEPTIBILITY TESTING - 10 DRUGS (BACTEC)",
    department: "Microbiology / Mycobacteriology",
    sampleType: "Mycobacterial Culture Isolate (Sputum / BAL / Tissue / Other)",
    parameters: [
      // Method printed once (not on every drug row) so the 13-row report fits on one page.
      p("dst_culture", "Mycobacterial Culture", "", "No growth / Negative", { method: "BACTEC MGIT 960 / Automated Liquid Culture-Based DST" }),
      p("dst_id", "Mycobacterium Identification", "", "Not detected"),
      p("dst_inh", "Isoniazid (INH)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_rif", "Rifampicin (RIF)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_emb", "Ethambutol (EMB)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_pza", "Pyrazinamide (PZA)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_str", "Streptomycin (STR)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_lfx", "Levofloxacin (LFX)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_mfx", "Moxifloxacin (MFX)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_amk", "Amikacin (AMK)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_kan", "Kanamycin (KAN)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_cap", "Capreomycin (CAP)", "", "Susceptible", { options: DST_RESULT }),
      p("dst_overall", "Overall DST Interpretation", "", "Drug susceptibility as per validated criteria"),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content: "",
        table: {
          headers: ["Observed Result", "Interpretation"],
          rows: [
            ["Susceptible (S)", "Organism is susceptible to the tested drug at the validated critical concentration"],
            ["Resistant (R)", "Organism is resistant to the tested drug at the validated critical concentration"],
            ["Indeterminate (I)", "Result cannot be reliably interpreted"],
            ["Not Tested (NT)", "Drug susceptibility not performed"],
            ["No Growth", "No mycobacterial growth detected during the specified incubation period"],
          ],
        },
      },
    ],
  },
  {
    codes: ["BC001"],
    name: "ACID PHOSPHATASE - PROSTATIC",
    department: "Biochemistry / Clinical Pathology",
    sampleType: "Serum",
    parameters: [
      p("pap", "Prostatic Acid Phosphatase (PAP)", "ng/mL", "Method-specific; refer to laboratory range"),
      p("pap_total", "Total Acid Phosphatase (if performed)", "U/L", "Method-specific"),
      p("pap_interp", "Prostatic Acid Phosphatase - Interpretation", "", "Within reference limit", { options: ["Within reference limit", "Above reference limit"] }),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content:
          "• Within reference range: No significant elevation detected.\n• Elevated: May be associated with prostatic disorders, including prostate carcinoma, particularly advanced disease.\n• Marked elevation: Requires clinical correlation and further evaluation.",
      },
    ],
  },
  {
    codes: ["BC002"],
    name: "ACID PHOSPHATASE - TOTAL",
    department: "Biochemistry / Clinical Pathology",
    sampleType: "Serum",
    parameters: [
      p("acp_total", "Total Acid Phosphatase", "U/L", "Method- and laboratory-specific"),
      p("acp_prostatic", "Prostatic Acid Phosphatase (if separately measured)", "U/L", "Method-specific"),
      p("acp_interp", "Total Acid Phosphatase - Interpretation", "", "Within reference limit", { options: ["Within reference limit", "Above reference limit"] }),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content:
          "• Within reference range: No significant elevation in total acid phosphatase activity.\n• Elevated: May be associated with prostatic disease, bone disorders, certain hematological conditions, or other tissue damage.\n• Increased prostatic fraction: May occur in prostate disorders, including advanced prostate cancer.",
      },
    ],
  },
  {
    codes: ["HM202"],
    name: "ACTIVATED PROTEIN C RESISTANCE (APCR)",
    department: "Hematology",
    sampleType: "Citrated Plasma",
    parameters: [
      p("apcr_ratio", "Activated Protein C Resistance (APCR) Ratio", "Ratio", "Generally ≥ 2.0; assay-specific", { min: 2.0 }),
      p("apcr_interp", "APCR Interpretation", "", "Normal", { options: ["Normal", "Resistant"] }),
      p("apcr_fvl", "Factor V Leiden Mutation (if separately tested)", "", "Not detected", { options: ["Not detected", "Detected"] }),
    ],
    interpretations: [
      {
        heading: "Clinical Interpretation",
        content:
          "• Normal APCR ratio: Normal response to activated protein C; no functional resistance detected.\n• Low APCR ratio: Suggests activated protein C resistance and may indicate Factor V Leiden-associated thrombophilia.\n• Abnormal result: May require confirmation by molecular testing for the Factor V Leiden mutation.",
      },
    ],
  },
  {
    codes: ["BC008"],
    name: "ADENOSINE DEAMINASE (ADA) - CSF",
    department: "Biochemistry",
    sampleType: "CSF",
    parameters: [p("ada_csf", "Adenosine Deaminase (ADA) - CSF", "U/L", "Laboratory-specific; commonly < 10", { max: 10 }), ADA_INTERPRETATION("ada_csf_interp")],
    interpretations: [
      {
        heading: "Clinical Significance",
        content:
          "CSF Adenosine Deaminase (ADA) is an enzyme marker used as an adjunctive investigation in the evaluation of suspected tuberculous meningitis. Increased ADA activity may be associated with lymphocytic immune activation in the cerebrospinal fluid.\nElevated CSF ADA levels may support the suspicion of tuberculous meningitis when correlated with clinical findings and other CSF investigations. However, ADA is not specific for tuberculosis and cannot independently establish the diagnosis.",
      },
      {
        heading: "Interpretation",
        content:
          "• Within reference range: No significant elevation of CSF ADA detected. Tuberculous meningitis cannot be excluded solely on this basis.\n• Elevated: May be suggestive of tuberculous meningitis in the appropriate clinical context.\n• Significantly elevated: Requires correlation with CSF cytology, protein, glucose, microbiological and molecular investigations.",
      },
    ],
  },
  {
    codes: ["BC004"],
    name: "ADENOSINE DEAMINASE (ADA) - ASCITIC FLUID",
    department: "Biochemistry",
    sampleType: "Ascitic Fluid",
    parameters: [p("ada_ascitic", "Adenosine Deaminase (ADA) - Ascitic Fluid", "U/L", "Generally < 30; method-specific", { max: 30 }), ADA_INTERPRETATION("ada_ascitic_interp")],
    interpretations: [
      {
        heading: "Clinical Significance",
        content:
          "Ascitic fluid ADA is used as an adjunctive investigation in the evaluation of suspected tuberculous peritonitis. Increased ADA activity may occur due to lymphocyte activation in the peritoneal cavity.\nElevated ADA levels, particularly in lymphocyte-predominant ascitic fluid, may support the diagnosis of tuberculous peritonitis. However, ADA results must be correlated with clinical findings and other investigations.",
      },
      {
        heading: "Interpretation",
        content:
          "• Within reference range: No significant elevation detected. Tuberculous peritonitis cannot be completely excluded.\n• Elevated: May suggest tuberculous peritonitis in the appropriate clinical context.\n• Markedly elevated: Requires correlation with ascitic fluid cell count, differential count, protein concentration, and microbiological findings.",
      },
    ],
  },
  {
    codes: ["BC005"],
    name: "ADENOSINE DEAMINASE (ADA) - PLEURAL FLUID",
    department: "Biochemistry",
    sampleType: "Pleural Fluid",
    parameters: [p("ada_pleural", "Adenosine Deaminase (ADA) - Pleural Fluid", "U/L", "Generally < 40; method-specific", { max: 40 }), ADA_INTERPRETATION("ada_pleural_interp")],
    interpretations: [
      {
        heading: "Interpretation",
        content:
          "• Within reference range: No significant elevation detected. Tuberculous pleural effusion cannot be completely excluded.\n• Elevated (≥ 40 U/L): May suggest tuberculous pleuritis, particularly with lymphocyte predominance.\n• Markedly elevated: Requires correlation with clinical findings, pleural fluid cytology, and microbiological investigations.",
      },
    ],
  },
  {
    codes: ["BC006"],
    name: "ADENOSINE DEAMINASE (ADA) - SERUM",
    department: "Biochemistry",
    sampleType: "Serum",
    parameters: [p("ada_serum", "Adenosine Deaminase (ADA) - Serum", "U/L", "Method-specific; refer to laboratory reference range")],
    interpretations: [
      {
        heading: "Interpretation",
        content:
          "• Within reference range: No significant elevation in serum ADA activity detected.\n• Increased: May be associated with tuberculosis, inflammatory disorders, liver diseases, or other conditions.\n• Markedly increased: Requires correlation with clinical findings and other relevant laboratory investigations.",
      },
    ],
  },
];
