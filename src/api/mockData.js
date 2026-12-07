/**
 * Mock dataset & stateful local demo database for SeeMeForward.
 * Mirrors the exact student scholarship data, period schedule, %MMP ranges,
 * and expense structures from the reference design.
 */

const DEMO_DB_KEY = 'smf_demo_db_v1';

export const DEMO_CREDENTIALS = {
  email: 'anya.berry@seemeforward.org',
  password: 'SeeMe2026!',
};

export const SCHOLARSHIP_PROFILE = {
  id: 'stu-101',
  name: 'Anya Berry',
  email: 'anya.berry@seemeforward.org',
  role: 'Scholarship Student',
  institution: 'Penn State University',
  program: 'B.S. Computer Science',
  campaign: 'SMF USA U',
  country: 'United States',
  level: 'University',
  representative: 'Laura Bennett',
  periodType: 'Semestral',
  paymentType: 'Prepaid',
  mmpPerYear: 50000,
  mmpPerPeriod: 25000,
};

export const MMP_RANGES = [
  { id: 'tier-100', minGrade: 3.4, maxGrade: 4.0, minSt: 85, maxSt: 100, percentMmp: 100 },
  { id: 'tier-66', minGrade: 3.0, maxGrade: 3.39, minSt: 75, maxSt: 84.99, percentMmp: 66.66 },
  { id: 'tier-33', minGrade: 2.4, maxGrade: 2.99, minSt: 60, maxSt: 74.99, percentMmp: 33.33 },
  { id: 'tier-0', minGrade: 0.0, maxGrade: 2.39, minSt: 0, maxSt: 59.99, percentMmp: 0 },
];

export const CURRENCIES = ['USD', 'VED', 'EUR', 'COP', 'MXN', 'PEN', 'ARS'];

export const PAYMENT_METHODS = ['Transfer', 'Mobile Payment', 'Zelle', 'Other'];

export const PAYMENT_CURRENCY_OPTIONS = [
  { code: 'USD', label: 'USD - United States Dollar (US$)' },
  { code: 'VED', label: 'VED - Bolívar (Bs)' },
  { code: 'EUR', label: 'EUR - Euro (€)' },
  { code: 'COP', label: 'COP - Colombian Peso' },
  { code: 'MXN', label: 'MXN - Mexican Peso' },
  { code: 'PEN', label: 'PEN - Peruvian Sol' },
  { code: 'ARS', label: 'ARS - Argentine Peso' },
];

export const ACCOUNT_TYPES = ['Checking', 'Savings'];

export const PAYMENT_BANKS = [
  'Bank of America',
  'JPMorgan Chase',
  'Wells Fargo',
  'PNC Bank',
  'Citibank',
  'Banesco',
  'Banco Mercantil',
  'Banco de Venezuela',
  'BBVA Provincial',
];

export const HOLDER_ID_TYPES = ['V', 'E', 'J', 'P', 'SSN', 'TIN', 'DL'];

export const PHONE_COUNTRY_CODES = ['+1', '+58', '+57', '+52', '+51', '+54', '+34'];

function createInitialApplicationProfile() {
  return {
    header: {
      campaign: 'SMF USA U',
      level: 'University',
      country: 'United States',
      date: '09/12/2025',
      school: 'Penn State University',
      student: 'Berry Anya',
      representative: 'Laura Bennett',
    },
    studentInfo: {
      firstName: 'Anya',
      lastName: 'Berry',
      birthdate: '04/12/1999',
      gender: 'Female',
      address1: '8361 NW 23rd St',
      address2: '',
      country: 'United States',
      state: 'Florida',
      city: 'Pembroke Pines',
      zip: '33024',
      email: 'anya@cbhsdeca.org',
      phoneCode: '+1',
      phone: '9548028463',
    },
    familyInfo: [
      {
        relationship: 'Guardian',
        isParentOrGuardian: false,
        firstName: 'Anya',
        lastName: 'Berry',
        birthdate: '04/12/1999',
        gender: 'Female',
        address1: '8361 NW 23rd St',
        address2: '',
        country: 'United States',
        state: 'Florida',
        city: 'Pembroke Pines',
        zip: '33024',
        email: 'anya@cbhsdeca.org',
        phoneCode: '+1',
        phone: '9548028463',
        occupation: 'Undergraduate Student',
        isStudent: true,
      },
    ],
    currentAcademicInfo: {
      name: 'Cypress Bay High School',
      website: 'https://cypressbay.browardschools.com',
      email: 'tamara.labossiere@browardschools.com',
      contact: 'Tamara Labossiere',
      phoneCode: '+1',
      phone: '754-323-0350',
      address1: '18600 Vista Park Blvd',
      address2: '',
      country: 'United States',
      state: 'Florida',
      city: 'Weston',
      zip: '33332',
      completedAcademicLevel: 'Secondary',
      gpa: 3.85,
      cumGpa: 3.80,
      rankingPosition: '24',
      rankingOf: '640',
      approvalMin: 2.00,
      approvalMax: 4.00,
      gradeRecordsFile: 'CypressBay_Transcript_2017.pdf',
      levelCompletionDate: '05/12/2017',
    },
    financialInfo: {
      annualHouseholdIncome: 10000.00,
      supportDocumentFile: 'Household_Income_Support_2017.pdf',
      dependentsCount: 1,
      parentsOccupation: 'N/A',
      comments: 'Financial aid requested to cover semestral university tuition and essential living costs.',
    },
    extracurricularActivities: [
      {
        activityName: 'DECA Leadership Chapter',
        location: 'Weston, FL',
        dateFrom: '09/01/2015',
        dateTo: '05/12/2017',
        contactName: 'Tamara Labossiere',
        phoneCode: '+1',
        phone: '754-323-0350',
        email: 'tamara.labossiere@browardschools.com',
        description: 'Community outreach, academic peer mentoring, and civic leadership workshops.',
      },
    ],
    personalPaymentInfo: {
      paymentMethod: 'Transfer',
      currency: 'USD',
      accountNumber: '123456987',
      accountType: 'Checking',
      bank: 'PNC Bank',
      accountHolder: 'Anya Berry',
      holderIdType: 'SSN',
      holderId: '***-**-4821',
      email: 'anya@cbhsdeca.org',
      phoneCode: '+1',
      phone: '9548028463',
      description: 'Personal student disbursement checking account.',
    },
    futureSchoolInfo: {
      sameAsCurrent: false,
      futureSchoolName: 'Penn State University',
      website: 'www.psu.edu',
      email: 'studentaid@psu.edu',
      contact: 'Office of Student Aid',
      phoneCode: '+1',
      phone: '814-865-4700',
      address1: '201 Old Main',
      address2: '',
      country: 'United States',
      state: 'Pennsylvania',
      city: 'University Park',
      zip: '16802',
    },
    academicPlan: {
      academicLevel: 'University',
      degreeMajor: 'Criminology',
      websiteUrl: 'https://www.psu.edu',
      projectedStartingDate: '08/28/2017',
      projectedYears: 4,
      initialYear: 1,
      typeOfPeriod: 'Semestral',
      initialPeriod: 'First',
      startDateInitialPeriod: '08/28/2017',
      endDateInitialPeriod: '12/20/2017',
      curriculumFile: 'PSU_Criminology_Curriculum.pdf',
      additionalComments: '4-year undergraduate degree plan structured into 8 semestral periods.',
    },
    gradesInfo: {
      gradeFormat: 'Numerics',
      minPassGrade: 2.00,
      maxGrade: 4.00,
      documentGradeFormatFile: 'PSU_Grading_Scale_Policy.pdf',
      additionalComments: 'Standard 0.00 to 4.00 numeric GPA scale.',
    },
    educationCosts: {
      educAmountPerPeriod: 15000.00,
      currency: 'USD - United States Dollar (US$)',
      docCostFile: 'PSU_Tuition_Schedule_2017.pdf',
      exchangeRate: 1.00,
      supExFile: '',
      educUsdPerPeriod: 15000.00,
      educUsdPerYear: 30000.00,
      additionalComments: 'Estimated semestral university tuition and academic fees.',
    },
    otherCostsNonEducation: [
      {
        concept: 'Campus Housing & Meal Plan',
        amount: 2350.00,
        currency: 'USD',
        exchangeRate: 1.00,
        amountUsd: 2350.00,
        supExFile: '',
        docCostFile: 'PSU_Housing_Contract.pdf',
      },
    ],
    schoolPaymentInfo: {
      paymentMethod: 'Transfer',
      currency: 'US$',
      schoolAccountNumber: '9876543210',
      accountType: 'Checking',
      bank: 'PNC Bank',
      accountHolder: 'Penn State University Bursar',
      holderIdType: 'TIN',
      holderId: '24-6000376',
      email: 'bursar@psu.edu',
      phoneCode: '+1',
      phone: '814-865-6528',
      branch: 'University Park Main Branch',
      address1: '103 Shields Building',
      address2: '',
      country: 'United States',
      state: 'Pennsylvania',
      city: 'University Park',
      zip: '16802',
      swift: 'PNCCUS33',
      aba: '043000096',
      description: 'Direct institutional wire / ACH to Penn State University Bursar Office.',
    },
    essay: {
      attachEssayFile: 'Anya_Berry_PayItForward_Essay.pdf',
    },
  };
}

export function computeMmpFromAvgGrade(avgGrade) {
  const num = Number(avgGrade);
  if (Number.isNaN(num) || num < 0) {
    return { stGrade: 0, percentMmp: 0, mmp: SCHOLARSHIP_PROFILE.mmpPerPeriod, scholarshipAmount: 0, tierId: null };
  }
  const clamped = Math.min(4.0, Math.max(0, num));
  const stGrade = Number((clamped * 25).toFixed(2));
  const matchedTier =
    MMP_RANGES.find((tier) => clamped >= tier.minGrade && clamped <= tier.maxGrade) ||
    MMP_RANGES[MMP_RANGES.length - 1];
  const percentMmp = matchedTier.percentMmp;
  const mmp = SCHOLARSHIP_PROFILE.mmpPerPeriod;
  const scholarshipAmount = Number(((mmp * percentMmp) / 100).toFixed(2));

  return {
    stGrade,
    percentMmp,
    mmp,
    scholarshipAmount,
    tierId: matchedTier.id,
  };
}

function createInitialDatabase() {
  return {
    authPassword: DEMO_CREDENTIALS.password,
    applicationProfile: createInitialApplicationProfile(),
    periods: [
      {
        id: 'U1S1',
        periodNumber: 1,
        periodCode: 'U1S1',
        startDate: '08/28/2017',
        endDate: '02/28/2018',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: {
          status: 'completed', // 'pending' | 'in_review' | 'completed'
          dateSent: '02/15/2018',
          avgGrades: 3.72,
          stGrade: 93.0,
          percentMmp: 100,
          mmp: 25000,
          scholarshipAmount: 25000,
          supportFile: { name: 'U1S1_Official_Transcript.pdf', size: 248120 },
          detail: 'Completed 18 credits in Computer Science & Calculus with honors standing.',
        },
        costs: {
          status: 'completed',
          dateSent: '09/10/2017',
          disbursementDate: '09/18/2017',
          schoolCostTotal: 14200,
          otherCostsTotal: 2350,
          totalUsd: 16550,
          comment: 'Fall semester tuition invoice, required lab textbooks, and campus dorm.',
          schoolItems: [
            {
              date: '2017-08-29',
              description: 'Fall Semester Undergraduate Tuition',
              amount: 13650,
              currency: 'USD',
              exchangeRate: 1,
              amountUsd: 13650,
              costDoc: { name: 'PennState_Tuition_U1S1.pdf', size: 185400 },
              exrDoc: null,
            },
            {
              date: '2017-09-02',
              description: 'Engineering Textbooks & Software License',
              amount: 550,
              currency: 'USD',
              exchangeRate: 1,
              amountUsd: 550,
              costDoc: { name: 'Bookstore_Receipt_U1S1.pdf', size: 92100 },
              exrDoc: null,
            },
          ],
          otherItems: [
            {
              date: '2017-09-04',
              description: 'Campus Housing & Meal Stipend',
              amount: 2350,
              currency: 'USD',
              exchangeRate: 1,
              amountUsd: 2350,
              costDoc: { name: 'Housing_Contract_U1S1.pdf', size: 144200 },
              exrDoc: null,
            },
          ],
        },
        checkIn: {
          status: 'completed',
          date: '02/20/2018',
          time: '10:30 AM',
          uploadDate: '02/21/2018',
          medium: 'videoCall',
          interviewer: 'Laura Bennett / Advisor',
          document: {
            name: 'Anya_Berry_CheckIn_U1S1.pdf',
          },
          comments:
            'Anya completed her first semester in Computer Science & Calculus with strong academic standing (3.72 GPA). She is actively involved in student mentoring and engineering study groups, remains aligned with her degree plan, and has no academic or financial blockers for the upcoming period.',
        },
        payment: {
          status: 'completed',
          date: '09/18/2017',
          uploadDate: '09/19/2017',
          scheduled: '09/15/2017',
          payoutUsd: 16550,
        },
      },
      {
        id: 'U1S2',
        periodNumber: 2,
        periodCode: 'U1S2',
        startDate: '02/28/2018',
        endDate: '08/28/2018',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: { status: 'pending' },
        costs: { status: 'pending' },
        checkIn: { status: 'pending', daysPending: 12 },
        payment: { status: 'pending', daysPending: 0 },
      },
      {
        id: 'U2S1',
        periodNumber: 3,
        periodCode: 'U2S1',
        startDate: '08/28/2018',
        endDate: '02/28/2019',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: { status: 'pending' },
        costs: { status: 'pending' },
        checkIn: { status: 'pending' },
        payment: { status: 'pending' },
      },
      {
        id: 'U2S2',
        periodNumber: 4,
        periodCode: 'U2S2',
        startDate: '02/28/2019',
        endDate: '08/28/2019',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: { status: 'pending' },
        costs: { status: 'pending' },
        checkIn: { status: 'pending' },
        payment: { status: 'pending' },
      },
      {
        id: 'U3S1',
        periodNumber: 5,
        periodCode: 'U3S1',
        startDate: '08/28/2019',
        endDate: '02/28/2020',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: { status: 'pending' },
        costs: { status: 'pending' },
        checkIn: { status: 'pending' },
        payment: { status: 'pending' },
      },
      {
        id: 'U3S2',
        periodNumber: 6,
        periodCode: 'U3S2',
        startDate: '02/28/2020',
        endDate: '08/28/2020',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: { status: 'pending' },
        costs: { status: 'pending' },
        checkIn: { status: 'pending' },
        payment: { status: 'pending' },
      },
      {
        id: 'U4S1',
        periodNumber: 7,
        periodCode: 'U4S1',
        startDate: '08/28/2020',
        endDate: '02/28/2021',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: { status: 'pending' },
        costs: { status: 'pending' },
        checkIn: { status: 'pending' },
        payment: { status: 'pending' },
      },
      {
        id: 'U4S2',
        periodNumber: 8,
        periodCode: 'U4S2',
        startDate: '02/28/2021',
        endDate: '08/28/2021',
        periodType: 'Semestral',
        paymentType: 'Prepaid',
        mmpPerYear: 50000,
        mmpPerPeriod: 25000,
        grade: { status: 'pending' },
        costs: { status: 'pending' },
        checkIn: { status: 'pending' },
        payment: { status: 'pending' },
      },
    ],
    notifications: [
      {
        id: 'notif-1',
        type: 'grade_due',
        icon: 'fa-star',
        titleKey: 'notifications.gradeDueTitle',
        bodyKey: 'notifications.gradeDueBody',
        params: { period: 'U1S2', date: '02/28/2018' },
        route: '/grades',
        createdAt: '2h ago',
        read: false,
      },
      {
        id: 'notif-2',
        type: 'cost_due',
        icon: 'fa-dollar-sign',
        titleKey: 'notifications.costDueTitle',
        bodyKey: 'notifications.costDueBody',
        params: { period: 'U1S2', date: '02/28/2018' },
        route: '/costs',
        createdAt: '1d ago',
        read: false,
      },
      {
        id: 'notif-3',
        type: 'grade_approved',
        icon: 'fa-circle-check',
        titleKey: 'notifications.gradeApprovedTitle',
        bodyKey: 'notifications.gradeApprovedBody',
        params: { period: 'U1S1' },
        route: '/history',
        createdAt: '5d ago',
        read: true,
      },
      {
        id: 'notif-4',
        type: 'cost_disbursed',
        icon: 'fa-receipt',
        titleKey: 'notifications.costDisbursedTitle',
        bodyKey: 'notifications.costDisbursedBody',
        params: { period: 'U1S1' },
        route: '/history',
        createdAt: '1w ago',
        read: true,
      },
    ],
  };
}

export function loadDatabase() {
  try {
    const raw = localStorage.getItem(DEMO_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed?.periods) && Array.isArray(parsed?.notifications)) {
        const seed = createInitialDatabase();
        const seedById = new Map(seed.periods.map((p) => [p.id, p]));
        let migrated = false;
        if (!parsed.authPassword) {
          parsed.authPassword = seed.authPassword;
          migrated = true;
        }
        if (!parsed.applicationProfile || !parsed.applicationProfile.studentInfo || !parsed.applicationProfile.essay) {
          parsed.applicationProfile = seed.applicationProfile;
          migrated = true;
        } else if (!parsed.applicationProfile.header?.representative) {
          parsed.applicationProfile.header = {
            ...seed.applicationProfile.header,
            ...parsed.applicationProfile.header,
            representative: seed.applicationProfile.header.representative,
          };
          migrated = true;
        }
        parsed.periods = parsed.periods.map((p) => {
          const seedPeriod = seedById.get(p.id);
          if (p.checkIn && p.payment) {
            if (
              p.checkIn.status === 'completed' &&
              seedPeriod?.checkIn &&
              (!p.checkIn.document || !p.checkIn.comments || !p.checkIn.interviewer)
            ) {
              migrated = true;
              return {
                ...p,
                checkIn: {
                  ...seedPeriod.checkIn,
                  ...p.checkIn,
                  document: p.checkIn.document || seedPeriod.checkIn.document,
                  comments: p.checkIn.comments || seedPeriod.checkIn.comments,
                  interviewer: p.checkIn.interviewer || seedPeriod.checkIn.interviewer,
                  time: p.checkIn.time || seedPeriod.checkIn.time,
                },
              };
            }
            return p;
          }
          migrated = true;
          return {
            ...p,
            checkIn: p.checkIn || seedPeriod?.checkIn || { status: 'pending' },
            payment: p.payment || seedPeriod?.payment || { status: 'pending' },
          };
        });
        if (migrated) {
          saveDatabase(parsed);
        }
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  const initial = createInitialDatabase();
  saveDatabase(initial);
  return initial;
}

export function saveDatabase(db) {
  try {
    localStorage.setItem(DEMO_DB_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota issues
  }
}

export function resetDatabase() {
  const fresh = createInitialDatabase();
  saveDatabase(fresh);
  return fresh;
}
