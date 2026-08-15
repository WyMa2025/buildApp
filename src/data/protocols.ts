import type { ChecklistTemplate, ProcedureTemplate } from "@/lib/types";

export const PROTOCOLS: ProcedureTemplate[] = [
  {
    id: "lap-chole",
    name: "Laparoscopic Cholecystectomy",
    specialty: "General Surgery",
    estimatedMinutes: 75,
    steps: [
      {
        id: "lc-1",
        order: 1,
        title: "Patient positioning & prep",
        detail:
          "Supine, arms tucked. Prep from nipples to mid-thigh. Ensure Foley if indicated.",
        watchFor: ["Pressure points", "Biliary colic → acute cholecystitis"],
      },
      {
        id: "lc-2",
        order: 2,
        title: "Establish pneumoperitoneum",
        detail:
          "Veress or optical entry at umbilicus. Insufflate to 12–15 mmHg. Confirm no high pressures.",
        watchFor: ["Prior midline lap → consider open Hasson"],
      },
      {
        id: "lc-3",
        order: 3,
        title: "Port placement",
        detail:
          "10 mm umbilical camera, 5 mm epigastric, 5 mm mid-clavicular lines RUQ.",
      },
      {
        id: "lc-4",
        order: 4,
        title: "Survey abdomen",
        detail:
          "Inspect liver, gallbladder, omentum. Document inflammation, adhesions, or unexpected findings.",
      },
      {
        id: "lc-5",
        order: 5,
        title: "Grasp fundus, retract cephalad",
        detail:
          "Assistant retracts fundus over liver. Expose Calot's triangle.",
      },
      {
        id: "lc-6",
        order: 6,
        title: "Dissect peritoneum at infundibulum",
        detail:
          "Clear peritoneum from Hartmann's pouch. Begin triangle dissection.",
        watchFor: ["Short cystic duct", "Mirizzi syndrome if dense inflammation"],
      },
      {
        id: "lc-7",
        order: 7,
        title: "Critical view of safety",
        detail:
          "Clear only two structures entering gallbladder: cystic artery and cystic duct. No other structures between clips and GB.",
        watchFor: [
          "Do NOT clip until CVS achieved",
          "Variant anatomy — accessory ducts",
        ],
      },
      {
        id: "lc-8",
        order: 8,
        title: "Clip and divide cystic artery",
        detail: "Double clip proximally, single distally. Divide with scissors.",
      },
      {
        id: "lc-9",
        order: 9,
        title: "Clip and divide cystic duct",
        detail:
          "Confirm cholangiogram if indicated. Double clip proximally, single distally.",
      },
      {
        id: "lc-10",
        order: 10,
        title: "Dissect gallbladder from liver bed",
        detail:
          "Electrocautery in avascular plane. Maintain hemostasis at liver edge.",
      },
      {
        id: "lc-11",
        order: 11,
        title: "Irrigate & hemostasis check",
        detail: "Irrigate gallbladder fossa. Check for bile leak or bleeding.",
      },
      {
        id: "lc-12",
        order: 12,
        title: "Extract gallbladder",
        detail: "Remove via umbilical port. Use retrieval bag if stones spill.",
      },
      {
        id: "lc-13",
        order: 13,
        title: "Final survey & desufflate",
        detail: "Confirm hemostasis. Remove ports under direct vision.",
      },
      {
        id: "lc-14",
        order: 14,
        title: "Close fascia & skin",
        detail: "Close 10 mm fascial defect. Skin closure per preference.",
      },
    ],
    branches: [
      {
        id: "lc-bleed",
        trigger: "bleeding",
        title: "Cystic artery hemorrhage",
        steps: [
          {
            id: "lc-b1",
            order: 1,
            title: "Direct pressure / suction",
            detail: "Maintain visibility. Avoid blind clipping.",
          },
          {
            id: "lc-b2",
            order: 2,
            title: "Proximal control",
            detail: "Clip or cauterize proximally on cystic artery.",
          },
          {
            id: "lc-b3",
            order: 3,
            title: "Conversion criteria",
            detail:
              "If not controlled in 5 min or unclear anatomy → consider conversion to open.",
          },
        ],
      },
      {
        id: "lc-convert",
        trigger: "conversion",
        title: "Conversion to open",
        steps: [
          {
            id: "lc-c1",
            order: 1,
            title: "Extend umbilical incision",
            detail: "Subcostal or midline extension based on exposure needed.",
          },
          {
            id: "lc-c2",
            order: 2,
            title: "Open cholecystectomy",
            detail: "Follow institutional open chole protocol.",
          },
        ],
      },
    ],
  },
  {
    id: "appendectomy",
    name: "Laparoscopic Appendectomy",
    specialty: "General Surgery",
    estimatedMinutes: 45,
    steps: [
      {
        id: "ap-1",
        order: 1,
        title: "Position & prep",
        detail: "Supine, Trendelenburg as needed. Prep abdomen.",
      },
      {
        id: "ap-2",
        order: 2,
        title: "Pneumoperitoneum & ports",
        detail: "Umbilical camera, LLQ and suprapubic 5 mm ports.",
      },
      {
        id: "ap-3",
        order: 3,
        title: "Identify appendix",
        detail: "Trace taenia to base. Assess inflammation and perforation.",
        watchFor: ["Retrocecal appendix", "Abscess → consider drainage first"],
      },
      {
        id: "ap-4",
        order: 4,
        title: "Divide mesoappendix",
        detail: "Ligate or seal mesentery to base.",
      },
      {
        id: "ap-5",
        order: 5,
        title: "Staple or ligate base",
        detail: "Endo-GIA or Endoloop at base. Confirm stump hemostasis.",
      },
      {
        id: "ap-6",
        order: 6,
        title: "Extract appendix",
        detail: "Remove via port in bag. Irrigate if contamination.",
      },
      {
        id: "ap-7",
        order: 7,
        title: "Close",
        detail: "Fascial closure at 10 mm. Skin per preference.",
      },
    ],
    branches: [
      {
        id: "ap-perforated",
        trigger: "perforated",
        title: "Perforated appendicitis",
        steps: [
          {
            id: "ap-p1",
            order: 1,
            title: "Culture & washout",
            detail: "Take peritoneal fluid cultures. Extensive irrigation.",
          },
          {
            id: "ap-p2",
            order: 2,
            title: "Drain consideration",
            detail: "Drain only if localized abscess not fully cleared.",
          },
        ],
      },
    ],
  },
  {
    id: "inguinal-hernia",
    name: "Laparoscopic Inguinal Hernia Repair (TEP)",
    specialty: "General Surgery",
    estimatedMinutes: 60,
    steps: [
      {
        id: "ih-1",
        order: 1,
        title: "Position & prep",
        detail: "Supine, slight Trendelenburg. Prep groin bilaterally if needed.",
      },
      {
        id: "ih-2",
        order: 2,
        title: "Open preperitoneal space",
        detail: "Balloon or blunt dissection below rectus. Create working space.",
      },
      {
        id: "ih-3",
        order: 3,
        title: "Port placement",
        detail: "Camera at umbilicus, working ports per TEP technique.",
      },
      {
        id: "ih-4",
        order: 4,
        title: "Reduce hernia sac",
        detail: "Reduce indirect and direct components. Identify cord structures.",
        watchFor: ["Cord lipoma", "Femoral hernia"],
      },
      {
        id: "ih-5",
        order: 5,
        title: "Mesh placement",
        detail: "15×10 cm mesh covering myopectineal orifice. No fixation or tack per protocol.",
      },
      {
        id: "ih-6",
        order: 6,
        title: "Desufflate & close",
        detail: "Remove ports. Close skin.",
      },
    ],
    branches: [],
  },
];

export const CHECKLISTS: ChecklistTemplate[] = [
  {
    type: "pre_op",
    title: "Pre-operative Checklist",
    items: [
      { id: "po-1", label: "Consent verified and documented", required: true },
      { id: "po-2", label: "Site marked (if applicable)", required: true },
      { id: "po-3", label: "Allergies reviewed", required: true },
      { id: "po-4", label: "Antibiotics given within 60 min", required: true },
      { id: "po-5", label: "DVT prophylaxis ordered", required: true },
      { id: "po-6", label: "Labs & imaging reviewed", required: true },
      { id: "po-7", label: "NPO status confirmed", required: true },
      { id: "po-8", label: "Blood products available (if needed)", required: false },
    ],
  },
  {
    type: "timeout",
    title: "Surgical Time-out (WHO)",
    items: [
      { id: "to-1", label: "Correct patient identity confirmed", required: true },
      { id: "to-2", label: "Correct procedure confirmed", required: true },
      { id: "to-3", label: "Correct site / side confirmed", required: true },
      { id: "to-4", label: "Consent matches procedure", required: true },
      { id: "to-5", label: "Antibiotic prophylaxis given", required: true },
      { id: "to-6", label: "Essential imaging displayed", required: false },
      { id: "to-7", label: "Special equipment / implants ready", required: false },
      { id: "to-8", label: "All team members introduced", required: true },
    ],
  },
  {
    type: "closing",
    title: "Closing Checklist",
    items: [
      { id: "cl-1", label: "Instrument count correct", required: true },
      { id: "cl-2", label: "Sponge count correct", required: true },
      { id: "cl-3", label: "Needle count correct", required: true },
      { id: "cl-4", label: "Specimen labeled correctly", required: true },
      { id: "cl-5", label: "Equipment problems addressed", required: true },
      { id: "cl-6", label: "Recovery plan reviewed", required: true },
    ],
  },
];

export function getProtocol(id: string): ProcedureTemplate | undefined {
  return PROTOCOLS.find((p) => p.id === id);
}

export function getChecklist(type: ChecklistTemplate["type"]): ChecklistTemplate {
  const found = CHECKLISTS.find((c) => c.type === type);
  if (!found) throw new Error(`Checklist ${type} not found`);
  return found;
}
