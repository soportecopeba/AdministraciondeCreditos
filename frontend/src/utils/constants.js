export const STORAGE_KEYS = {
  USER: 'cooperativa_user',
  PAYMENTS: 'cooperativa_payments',
  LOCATIONS: 'cooperativa_locations',
};

export const PAYMENT_TYPES = [
  { value: 1, label: 'Visita asociado pagador en la Agencia', seccion: 3 },
  { value: 2, label: 'Visita Fiador en la Agencia', seccion: 3 },
  { value: 3, label: 'Visita codeudor en la Agencia ', seccion: 3 },
  { value: 4, label: 'Visita del Asociado y Fiador en la Agencia', seccion: 3 },
  { value: 5, label: '2-3 DIAS DE GRACIA: Llamada recordatoria efectiva', seccion: 2 },
  { value: 6, label: 'Dia 4: Llamada recordatoria efectiva', seccion: 2 },
  { value: 7, label: '5-14 DIAS: Notificación al deudor: ASESOR DE CRÉDITOS', seccion: 2 },
  { value: 8, label: '15-29 DÍAS: Notificación al deudor: ASESOR DE CRÉDITOS', seccion: 2 },
  { value: 9, label: '30-39 DÍAS: Notificación al deudor: ASESOR DE CRÉDITOS', seccion: 2 },
  { value: 10, label: ' 40-59 DÍAS: Notificación al deudor y fiador: ASESOR DE CRÉDITO', seccion: 2 },
  { value: 11, label: '60-79 DÍAS: Notificación al deudor y fiador: ASESOR DE CRÉDITOS Y JEFE DE AGENCIA', seccion: 2 },
  { value: 12, label: '80-89 DÍAS: Notificación al deudor y fiador: ASESOR DE CRÉDITOS Y JEFE DE AGENCIA', seccion: 2 },
  { value: 13, label: '90-119 DÍAS: Nota Extra Judicial 1 al deudor y fiador: ASESOR DE CRÉDITOS, JEFE DE AGENCIA Y SUPERVISOR', seccion: 2 },
  { value: 14, label: '120-149 DÍAS: Nota Extra Judicial 2 al deudor y fiador: ASESOR DE CRÉDITOS, JEFE DE AGENCIA Y SUPERVISOR', seccion: 2 },
  { value: 15, label: '150-199 DÍAS: Nota Extra Judicial 3 al deudor y fiador: ASESOR DE CRÉDITOS, JEFE DE AGENCIA, SUPERVISOR Y ABOGADO', seccion: 2 },
];

const GARANTIA_OPTIONS = [
  {
    label: "Derechos posesorios",
    value: "derechos_posesorios"
  },
  {
    label: "Registrado",
    value: "registrado"
  }
];

export const LOCATION_TYPES = [
  { value: 'deudor', label: 'Deudor' },
  { value: 'fiador', label: 'Fiador' },
  { value: 'codeudor', label: 'Codeudor' },
  { value: 'garantia', label: 'Garantía' },
];

export const GPS_CONFIG = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};





export const MAX_GPS_ACCURACY = 500; // 100 metros, ajusta según tus necesidades
export const DEMO_USERS = [
  { username: 'asesor1', password: 'demo123', name: 'Juan Pérez' },
  { username: 'asesor2', password: 'demo123', name: 'María González' },
  { username: 'admin', password: 'admin123', name: 'Administrador' },
];

export const DEMO_CLIENTS = [
  { code: 'CLI001', name: 'Carlos Ramírez', credit: '1000003353' },
  { code: 'CLI002', name: 'Ana Martínez', credit: '1000003354' },
  { code: 'CLI003', name: 'Luis Torres', credit: '1000003355' },
  { code: 'CLI004', name: 'Patricia Vega', credit: '1000003356' },
  { code: 'CLI005', name: 'Roberto Silva', credit: '10000033' },
];

export const DOCUMENTS = [
  {
    id: 1,
    title: 'Oficio de Pago de Comisiones',
    description: 'Documento oficial sobre el pago de comisiones a asesores',
    filename: 'oficio-pago-comisiones.pdf',
    url: '/pdfs/oficio-pago-comisiones.pdf'
  },
  {
    id: 2,
    title: 'Oficio de Gestión de Cobros',
    description: 'Lineamientos para la gestión de cobros y recuperación de cartera',
    filename: 'oficio-gestion-cobros.pdf',
    url: '/pdfs/oficio-gestion-cobros.pdf'
  },
  {
    id: 3,
    title: 'Reglamentos Internos',
    description: 'Reglamentos internos de la cooperativa',
    filename: 'reglamentos-internos.pdf',
    url: '/pdfs/reglamentos-internos.pdf'
  },
  {
    id: 4,
    title: 'Manual de Cumplimiento',
    description: 'Manual de cumplimiento normativo y buenas prácticas',
    filename: 'manual-cumplimiento.pdf',
    url: '/pdfs/manual-cumplimiento.pdf'
  },
];
