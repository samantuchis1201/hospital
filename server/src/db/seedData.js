const bcrypt = require('bcryptjs');

const HOSPITALS = [
  {
    "id": 1,
    "slug": "polanco",
    "name": "Hospital Valmont Polanco",
    "city": "Ciudad de México",
    "zone": "Polanco",
    "address": "Av. Presidente Masaryk 412, Polanco III Secc, Miguel Hidalgo, 11540 CDMX",
    "phone": "55 5280 9100",
    "lat": 19.4319,
    "lng": -99.1945,
    "emergency_24h": true,
    "parking": true
  },
  {
    "id": 2,
    "slug": "santa-fe",
    "name": "Hospital Valmont Santa Fe",
    "city": "Ciudad de México",
    "zone": "Santa Fe",
    "address": "Av. Vasco de Quiroga 3800, Contadero, Cuajimalpa, 05348 CDMX",
    "phone": "55 5292 8400",
    "lat": 19.3612,
    "lng": -99.2721,
    "emergency_24h": true,
    "parking": true
  },
  {
    "id": 3,
    "slug": "pedregal",
    "name": "Hospital Valmont Pedregal",
    "city": "Ciudad de México",
    "zone": "Pedregal",
    "address": "Camino a Santa Teresa 1055, Héroes de Padierna, Magdalena Contreras, 10700 CDMX",
    "phone": "55 5652 7700",
    "lat": 19.3036,
    "lng": -99.2229,
    "emergency_24h": true,
    "parking": true
  },
  {
    "id": 4,
    "slug": "lindavista",
    "name": "Hospital Valmont Lindavista",
    "city": "Ciudad de México",
    "zone": "Lindavista",
    "address": "Av. Instituto Politécnico Nacional 1840, Lindavista, Gustavo A. Madero, 07300 CDMX",
    "phone": "55 5754 6200",
    "lat": 19.4932,
    "lng": -99.1338,
    "emergency_24h": true,
    "parking": true
  },
  {
    "id": 5,
    "slug": "satelite",
    "name": "Hospital Valmont Satélite",
    "city": "Estado de México",
    "zone": "Satélite",
    "address": "Circuito Centro Comercial 2251, Cd. Satélite, Naucalpan, 53100 Méx.",
    "phone": "55 5393 4500",
    "lat": 19.5112,
    "lng": -99.2345,
    "emergency_24h": true,
    "parking": true
  },
  {
    "id": 6,
    "slug": "interlomas",
    "name": "Hospital Valmont Interlomas",
    "city": "Estado de México",
    "zone": "Interlomas",
    "address": "Vialidad de la Barranca 6, Valle de las Palmas, Huixquilucan, 52787 Méx.",
    "phone": "55 5246 3100",
    "lat": 19.3991,
    "lng": -99.2778,
    "emergency_24h": true,
    "parking": true
  },
  {
    "id": 7,
    "slug": "san-pedro",
    "name": "Hospital Valmont San Pedro",
    "city": "Monterrey",
    "zone": "Valle Oriente",
    "address": "Av. Batallón de San Patricio 112, Valle Oriente, 66269 San Pedro Garza García, N.L.",
    "phone": "81 8368 5500",
    "lat": 25.6502,
    "lng": -100.3358,
    "emergency_24h": true,
    "parking": true
  },
  {
    "id": 8,
    "slug": "puerta-de-hierro",
    "name": "Hospital Valmont Puerta de Hierro",
    "city": "Guadalajara",
    "zone": "Puerta de Hierro",
    "address": "Blvd. Puerta de Hierro 5150, Zapopan, 45116 Jalisco",
    "phone": "33 3848 2900",
    "lat": 20.7104,
    "lng": -103.4126,
    "emergency_24h": true,
    "parking": true
  }
];

const SPECIALTIES = [
  {
    "id": 1,
    "slug": "cardiologia",
    "name": "Cardiología",
    "description": "Diagnóstico y tratamiento de enfermedades cardiovasculares, hipertensión, arritmias y chequeo cardíaco integral.",
    "base_price_mxn": 1800,
    "duration_min": 45,
    "icon": "HeartPulse",
    "keywords": [
      "corazon",
      "pecho",
      "presion",
      "hipertension",
      "palpitaciones",
      "arritmia",
      "cardio"
    ]
  },
  {
    "id": 2,
    "slug": "neumologia",
    "name": "Neumología",
    "description": "Atención especializada en sistema respiratorio, asma, EPOC, tos crónica, apnea del sueño y rehabilitación pulmonar.",
    "base_price_mxn": 1650,
    "duration_min": 40,
    "icon": "Wind",
    "keywords": [
      "pulmon",
      "tos",
      "respirar",
      "aire",
      "asma",
      "bronquitis",
      "pecho",
      "flema",
      "ahogo"
    ]
  },
  {
    "id": 3,
    "slug": "nefrologia",
    "name": "Nefrología",
    "description": "Prevención y manejo de enfermedad renal, cálculos renales complejos, hipertensión renal y función urinaria.",
    "base_price_mxn": 1750,
    "duration_min": 45,
    "icon": "Droplets",
    "keywords": [
      "riñon",
      "rinon",
      "renal",
      "orina",
      "calculos",
      "retencion",
      "hinchazon"
    ]
  },
  {
    "id": 4,
    "slug": "neurologia",
    "name": "Neurología",
    "description": "Evaluación de migrañas, vértigo, trastornos del sueño, memoria, neuropatías y sistema nervioso central.",
    "base_price_mxn": 1900,
    "duration_min": 50,
    "icon": "Brain",
    "keywords": [
      "cabeza",
      "migraña",
      "migrana",
      "mareo",
      "vertigo",
      "hormigueo",
      "convulsion",
      "memoria",
      "nervio"
    ]
  },
  {
    "id": 5,
    "slug": "dermatologia",
    "name": "Dermatología",
    "description": "Dermatología clínica y estética: acné, dermatitis, revisión de lunares, caída capilar y procedimientos láser.",
    "base_price_mxn": 1500,
    "duration_min": 35,
    "icon": "Sparkles",
    "keywords": [
      "piel",
      "ronchas",
      "acne",
      "manchas",
      "lunar",
      "picazon",
      "cabello",
      "alergia piel",
      "erupcion"
    ]
  },
  {
    "id": 6,
    "slug": "traumatologia",
    "name": "Traumatología y Ortopedia",
    "description": "Lesiones deportivas, dolor articular, columna, rodilla, fracturas y cirugía ortopédica de mínima invasión.",
    "base_price_mxn": 1600,
    "duration_min": 40,
    "icon": "Bone",
    "keywords": [
      "hueso",
      "rodilla",
      "espalda",
      "hombro",
      "fractura",
      "esguince",
      "tobillo",
      "articulacion",
      "musculo"
    ]
  },
  {
    "id": 7,
    "slug": "ginecologia",
    "name": "Ginecología y Obstetricia",
    "description": "Salud integral femenina, control prenatal de alta especialidad, colposcopía y chequeo preventivo anual.",
    "base_price_mxn": 1550,
    "duration_min": 40,
    "icon": "ShieldPlus",
    "keywords": [
      "embarazo",
      "menstruacion",
      "gineco",
      "ovario",
      "prenatal",
      "mujer",
      "colico"
    ]
  },
  {
    "id": 8,
    "slug": "pediatria",
    "name": "Pediatría",
    "description": "Cuidado integral para recién nacidos, niños y adolescentes: crecimiento, vacunación y urgencias pediátricas.",
    "base_price_mxn": 1300,
    "duration_min": 35,
    "icon": "Baby",
    "keywords": [
      "niño",
      "nino",
      "bebe",
      "hijo",
      "pediatra",
      "vacuna",
      "fiebre infantil"
    ]
  },
  {
    "id": 9,
    "slug": "oftalmologia",
    "name": "Oftalmología",
    "description": "Cirugía refractiva, evaluación de retina, glaucoma, cataratas, ojo seco y graduación especializada.",
    "base_price_mxn": 1500,
    "duration_min": 40,
    "icon": "Eye",
    "keywords": [
      "ojo",
      "vista",
      "borroso",
      "lentes",
      "ardor ojos",
      "catarata",
      "vision"
    ]
  },
  {
    "id": 10,
    "slug": "gastroenterologia",
    "name": "Gastroenterología",
    "description": "Endoscopía, reflujo, gastritis, colitis, hígado graso y salud digestiva avanzada.",
    "base_price_mxn": 1650,
    "duration_min": 40,
    "icon": "Activity",
    "keywords": [
      "estomago",
      "panza",
      "reflujo",
      "acidez",
      "gastritis",
      "colitis",
      "diarrea",
      "higado",
      "digestivo"
    ]
  },
  {
    "id": 11,
    "slug": "endocrinologia",
    "name": "Endocrinología",
    "description": "Manejo de tiroides, diabetes, metabolismo, hormonas y control metabólico integral.",
    "base_price_mxn": 1600,
    "duration_min": 45,
    "icon": "Dna",
    "keywords": [
      "tiroides",
      "diabetes",
      "azucar",
      "glucosa",
      "hormona",
      "metabolismo",
      "peso"
    ]
  },
  {
    "id": 12,
    "slug": "urologia",
    "name": "Urología",
    "description": "Salud urinaria masculina y femenina, próstata, litiasis urinaria y urología láser.",
    "base_price_mxn": 1700,
    "duration_min": 40,
    "icon": "Microscope",
    "keywords": [
      "prostata",
      "infeccion urinaria",
      "ardor orinar",
      "vejiga",
      "urologo"
    ]
  },
  {
    "id": 13,
    "slug": "otorrinolaringologia",
    "name": "Otorrinolaringología",
    "description": "Atención a oídos, nariz, garganta, sinusitis, ronquido, rinitis y vértigo vestibular.",
    "base_price_mxn": 1450,
    "duration_min": 35,
    "icon": "Ear",
    "keywords": [
      "oido",
      "nariz",
      "garganta",
      "anginas",
      "sinusitis",
      "ronquido",
      "congestion",
      "audicion"
    ]
  },
  {
    "id": 14,
    "slug": "medicina-interna",
    "name": "Medicina Interna",
    "description": "Valoración diagnóstica integral para adultos, check-up ejecutivo y manejo de padecimientos crónicos.",
    "base_price_mxn": 1400,
    "duration_min": 45,
    "icon": "Stethoscope",
    "keywords": [
      "chequeo",
      "checkup",
      "general",
      "fiebre",
      "cansancio",
      "malestar",
      "fatiga",
      "gripa"
    ]
  },
  {
    "id": 15,
    "slug": "odontologia",
    "name": "Odontología y Ortodoncia",
    "description": "Ortodoncia invisible, implantes, estética dental, endodoncia y rehabilitación oral de alta precisión.",
    "base_price_mxn": 1200,
    "duration_min": 45,
    "icon": "Smile",
    "keywords": [
      "diente",
      "muela",
      "brackets",
      "ortodoncia",
      "caries",
      "encia",
      "limpieza dental",
      "blanqueamiento"
    ]
  }
];

const HOSPITAL_SPECIALTIES = [{"hospital_id": 1, "specialty_id": 1}, {"hospital_id": 1, "specialty_id": 2}, {"hospital_id": 1, "specialty_id": 3}, {"hospital_id": 1, "specialty_id": 4}, {"hospital_id": 1, "specialty_id": 5}, {"hospital_id": 1, "specialty_id": 6}, {"hospital_id": 1, "specialty_id": 7}, {"hospital_id": 1, "specialty_id": 8}, {"hospital_id": 1, "specialty_id": 9}, {"hospital_id": 1, "specialty_id": 10}, {"hospital_id": 1, "specialty_id": 11}, {"hospital_id": 1, "specialty_id": 12}, {"hospital_id": 1, "specialty_id": 13}, {"hospital_id": 1, "specialty_id": 14}, {"hospital_id": 1, "specialty_id": 15}, {"hospital_id": 2, "specialty_id": 1}, {"hospital_id": 2, "specialty_id": 2}, {"hospital_id": 2, "specialty_id": 3}, {"hospital_id": 2, "specialty_id": 4}, {"hospital_id": 2, "specialty_id": 5}, {"hospital_id": 2, "specialty_id": 6}, {"hospital_id": 2, "specialty_id": 7}, {"hospital_id": 2, "specialty_id": 9}, {"hospital_id": 2, "specialty_id": 10}, {"hospital_id": 2, "specialty_id": 11}, {"hospital_id": 2, "specialty_id": 14}, {"hospital_id": 2, "specialty_id": 15}, {"hospital_id": 3, "specialty_id": 1}, {"hospital_id": 3, "specialty_id": 2}, {"hospital_id": 3, "specialty_id": 3}, {"hospital_id": 3, "specialty_id": 5}, {"hospital_id": 3, "specialty_id": 6}, {"hospital_id": 3, "specialty_id": 7}, {"hospital_id": 3, "specialty_id": 8}, {"hospital_id": 3, "specialty_id": 10}, {"hospital_id": 3, "specialty_id": 12}, {"hospital_id": 3, "specialty_id": 13}, {"hospital_id": 3, "specialty_id": 14}, {"hospital_id": 3, "specialty_id": 15}, {"hospital_id": 4, "specialty_id": 1}, {"hospital_id": 4, "specialty_id": 2}, {"hospital_id": 4, "specialty_id": 5}, {"hospital_id": 4, "specialty_id": 6}, {"hospital_id": 4, "specialty_id": 7}, {"hospital_id": 4, "specialty_id": 8}, {"hospital_id": 4, "specialty_id": 9}, {"hospital_id": 4, "specialty_id": 10}, {"hospital_id": 4, "specialty_id": 13}, {"hospital_id": 4, "specialty_id": 14}, {"hospital_id": 4, "specialty_id": 15}, {"hospital_id": 5, "specialty_id": 1}, {"hospital_id": 5, "specialty_id": 5}, {"hospital_id": 5, "specialty_id": 6}, {"hospital_id": 5, "specialty_id": 7}, {"hospital_id": 5, "specialty_id": 8}, {"hospital_id": 5, "specialty_id": 10}, {"hospital_id": 5, "specialty_id": 11}, {"hospital_id": 5, "specialty_id": 13}, {"hospital_id": 5, "specialty_id": 14}, {"hospital_id": 5, "specialty_id": 15}, {"hospital_id": 6, "specialty_id": 1}, {"hospital_id": 6, "specialty_id": 2}, {"hospital_id": 6, "specialty_id": 4}, {"hospital_id": 6, "specialty_id": 5}, {"hospital_id": 6, "specialty_id": 6}, {"hospital_id": 6, "specialty_id": 7}, {"hospital_id": 6, "specialty_id": 8}, {"hospital_id": 6, "specialty_id": 9}, {"hospital_id": 6, "specialty_id": 11}, {"hospital_id": 6, "specialty_id": 14}, {"hospital_id": 6, "specialty_id": 15}, {"hospital_id": 7, "specialty_id": 1}, {"hospital_id": 7, "specialty_id": 2}, {"hospital_id": 7, "specialty_id": 3}, {"hospital_id": 7, "specialty_id": 4}, {"hospital_id": 7, "specialty_id": 5}, {"hospital_id": 7, "specialty_id": 6}, {"hospital_id": 7, "specialty_id": 7}, {"hospital_id": 7, "specialty_id": 8}, {"hospital_id": 7, "specialty_id": 10}, {"hospital_id": 7, "specialty_id": 12}, {"hospital_id": 7, "specialty_id": 14}, {"hospital_id": 7, "specialty_id": 15}, {"hospital_id": 8, "specialty_id": 1}, {"hospital_id": 8, "specialty_id": 2}, {"hospital_id": 8, "specialty_id": 4}, {"hospital_id": 8, "specialty_id": 5}, {"hospital_id": 8, "specialty_id": 6}, {"hospital_id": 8, "specialty_id": 7}, {"hospital_id": 8, "specialty_id": 8}, {"hospital_id": 8, "specialty_id": 9}, {"hospital_id": 8, "specialty_id": 10}, {"hospital_id": 8, "specialty_id": 11}, {"hospital_id": 8, "specialty_id": 13}, {"hospital_id": 8, "specialty_id": 14}, {"hospital_id": 8, "specialty_id": 15}];

const DOCTORS = [
  {
    "id": 1,
    "full_name": "Dra. Laura Mendoza",
    "specialty_id": 1,
    "license_number": "CED-8841201",
    "years_experience": 14,
    "rating": 4.9,
    "email": "dra.mendoza@valmont.mx",
    "bio": "Cardióloga intervencionista certificada por el Consejo Mexicano de Cardiología."
  },
  {
    "id": 2,
    "full_name": "Dr. Mauricio Castellanos",
    "specialty_id": 1,
    "license_number": "CED-7731094",
    "years_experience": 18,
    "rating": 5.0,
    "email": "dr.castellanos@valmont.mx",
    "bio": "Especialista en ecocardiografía y prevención cardiovascular."
  },
  {
    "id": 3,
    "full_name": "Dra. Valeria Domínguez",
    "specialty_id": 1,
    "license_number": "CED-9104822",
    "years_experience": 11,
    "rating": 4.8,
    "email": "dra.dominguez@valmont.mx",
    "bio": "Cardiología clínica y rehabilitación cardíaca."
  },
  {
    "id": 4,
    "full_name": "Dr. Alejandro Ibáñez",
    "specialty_id": 2,
    "license_number": "CED-8129403",
    "years_experience": 15,
    "rating": 4.9,
    "email": "dr.ibanez@valmont.mx",
    "bio": "Neumólogo egresado del INER, experto en asma y medicina del sueño."
  },
  {
    "id": 5,
    "full_name": "Dra. Sofía Benítez",
    "specialty_id": 2,
    "license_number": "CED-9320185",
    "years_experience": 10,
    "rating": 4.9,
    "email": "dra.benitez@valmont.mx",
    "bio": "Especialista en broncoscopía y enfermedades respiratorias crónicas."
  },
  {
    "id": 6,
    "full_name": "Dr. Fernando Altamirano",
    "specialty_id": 3,
    "license_number": "CED-7450921",
    "years_experience": 19,
    "rating": 5.0,
    "email": "dr.altamirano@valmont.mx",
    "bio": "Nefrólogo de alta especialidad con fellowship en trasplante renal."
  },
  {
    "id": 7,
    "full_name": "Dra. Camila Ordoñez",
    "specialty_id": 3,
    "license_number": "CED-8932011",
    "years_experience": 12,
    "rating": 4.9,
    "email": "dra.ordonez@valmont.mx",
    "bio": "Especialista en hipertensión resistente y salud renal preventiva."
  },
  {
    "id": 8,
    "full_name": "Dr. Rodrigo Santamaría",
    "specialty_id": 4,
    "license_number": "CED-7640228",
    "years_experience": 17,
    "rating": 5.0,
    "email": "dr.santamaria@valmont.mx",
    "bio": "Neurólogo clínico especialista en cefaleas, migraña y neurofisiología."
  },
  {
    "id": 9,
    "full_name": "Dra. Elena Villalobos",
    "specialty_id": 4,
    "license_number": "CED-9018432",
    "years_experience": 11,
    "rating": 4.8,
    "email": "dra.villalobos@valmont.mx",
    "bio": "Especialista en trastornos del movimiento y memoria."
  },
  {
    "id": 10,
    "full_name": "Dra. Regina Morales",
    "specialty_id": 5,
    "license_number": "CED-8761230",
    "years_experience": 13,
    "rating": 5.0,
    "email": "dra.morales@valmont.mx",
    "bio": "Dermatóloga clínica y dermato-oncología con mapeo digital de lunares."
  },
  {
    "id": 11,
    "full_name": "Dr. Esteban Quiroz",
    "specialty_id": 5,
    "license_number": "CED-9182340",
    "years_experience": 9,
    "rating": 4.9,
    "email": "dr.quiroz@valmont.mx",
    "bio": "Dermatología médica, tricología y tratamientos láser."
  },
  {
    "id": 12,
    "full_name": "Dr. Héctor Salgado",
    "specialty_id": 6,
    "license_number": "CED-7903412",
    "years_experience": 16,
    "rating": 4.9,
    "email": "dr.salgado@valmont.mx",
    "bio": "Cirujano ortopedista especializado en rodilla, hombro y medicina deportiva."
  },
  {
    "id": 13,
    "full_name": "Dra. Paola Cisneros",
    "specialty_id": 6,
    "license_number": "CED-8890124",
    "years_experience": 12,
    "rating": 4.8,
    "email": "dra.cisneros@valmont.mx",
    "bio": "Especialista en cirugía de columna y rehabilitación traumatológica."
  },
  {
    "id": 14,
    "full_name": "Dra. Mariana Del Valle",
    "specialty_id": 7,
    "license_number": "CED-8340199",
    "years_experience": 14,
    "rating": 5.0,
    "email": "dra.delvalle@valmont.mx",
    "bio": "Ginecóloga obstetra con subespecialidad en medicina materno-fetal."
  },
  {
    "id": 15,
    "full_name": "Dra. Natalia Paredes",
    "specialty_id": 7,
    "license_number": "CED-9012388",
    "years_experience": 10,
    "rating": 4.9,
    "email": "dra.paredes@valmont.mx",
    "bio": "Cirugía ginecológica laparoscópica y salud reproductiva."
  },
  {
    "id": 16,
    "full_name": "Dra. Andrea Vega",
    "specialty_id": 8,
    "license_number": "CED-8561042",
    "years_experience": 13,
    "rating": 5.0,
    "email": "dra.vega@valmont.mx",
    "bio": "Pediatra neonatóloga con enfoque cálido y medicina preventiva infantil."
  },
  {
    "id": 17,
    "full_name": "Dr. Diego Escobedo",
    "specialty_id": 8,
    "license_number": "CED-9120445",
    "years_experience": 9,
    "rating": 4.9,
    "email": "dr.escobedo@valmont.mx",
    "bio": "Pediatría integral, alergias infantiles y desarrollo adolescente."
  },
  {
    "id": 18,
    "full_name": "Dr. Gabriel Montes",
    "specialty_id": 9,
    "license_number": "CED-7891103",
    "years_experience": 16,
    "rating": 4.9,
    "email": "dr.montes@valmont.mx",
    "bio": "Oftalmólogo cirujano especialista en segmento anterior y LASIK."
  },
  {
    "id": 19,
    "full_name": "Dra. Claudia Ferrer",
    "specialty_id": 9,
    "license_number": "CED-8672311",
    "years_experience": 12,
    "rating": 4.9,
    "email": "dra.ferrer@valmont.mx",
    "bio": "Especialista en retina, mácula y glaucoma."
  },
  {
    "id": 20,
    "full_name": "Dr. Arturo Solís",
    "specialty_id": 10,
    "license_number": "CED-8109244",
    "years_experience": 15,
    "rating": 4.9,
    "email": "dr.solis@valmont.mx",
    "bio": "Gastroenterólogo y endoscopista gastrointestinal de alta resolución."
  },
  {
    "id": 21,
    "full_name": "Dra. Ximena Treviño",
    "specialty_id": 10,
    "license_number": "CED-9083211",
    "years_experience": 10,
    "rating": 4.8,
    "email": "dra.trevino@valmont.mx",
    "bio": "Especialista en microbiota, reflujo y enfermedad hepática."
  },
  {
    "id": 22,
    "full_name": "Dra. Beatriz Lozano",
    "specialty_id": 11,
    "license_number": "CED-8230198",
    "years_experience": 14,
    "rating": 4.9,
    "email": "dra.lozano@valmont.mx",
    "bio": "Endocrinóloga certificada en tiroides, diabetes y salud metabólica."
  },
  {
    "id": 23,
    "full_name": "Dr. Iván Carrasco",
    "specialty_id": 11,
    "license_number": "CED-8921044",
    "years_experience": 11,
    "rating": 4.8,
    "email": "dr.carrasco@valmont.mx",
    "bio": "Especialista en endocrinología clínica y metabolismo deportivo."
  },
  {
    "id": 24,
    "full_name": "Dr. Javier Roldán",
    "specialty_id": 12,
    "license_number": "CED-7765012",
    "years_experience": 17,
    "rating": 4.9,
    "email": "dr.roldan@valmont.mx",
    "bio": "Urólogo especialista en cirugía robótica y litiasis láser."
  },
  {
    "id": 25,
    "full_name": "Dra. Lucía Peñaloza",
    "specialty_id": 13,
    "license_number": "CED-8612904",
    "years_experience": 12,
    "rating": 4.9,
    "email": "dra.penaloza@valmont.mx",
    "bio": "Otorrinolaringóloga especialista en rinología y cirugía de senos paranasales."
  },
  {
    "id": 26,
    "full_name": "Dr. Nicolás Pardo",
    "specialty_id": 13,
    "license_number": "CED-9055120",
    "years_experience": 9,
    "rating": 4.8,
    "email": "dr.pardo@valmont.mx",
    "bio": "Especialista en audiología, vértigo y apnea obstructiva."
  },
  {
    "id": 27,
    "full_name": "Dr. Santiago Reyes",
    "specialty_id": 14,
    "license_number": "CED-7981205",
    "years_experience": 16,
    "rating": 5.0,
    "email": "dr.reyes@valmont.mx",
    "bio": "Internista líder en programas de check-up ejecutivo y medicina preventiva."
  },
  {
    "id": 28,
    "full_name": "Dra. Fernanda Alcántara",
    "specialty_id": 14,
    "license_number": "CED-8840912",
    "years_experience": 12,
    "rating": 4.9,
    "email": "dra.alcantara@valmont.mx",
    "bio": "Diagnóstico complejo y control integral del paciente adulto."
  },
  {
    "id": 29,
    "full_name": "Dr. Ricardo Cruz",
    "specialty_id": 15,
    "license_number": "CED-8450112",
    "years_experience": 13,
    "rating": 5.0,
    "email": "dr.cruz@valmont.mx",
    "bio": "Ortodoncista certificado en alineadores invisibles y diseño de sonrisa."
  },
  {
    "id": 30,
    "full_name": "Dra. Paulina Navarro",
    "specialty_id": 15,
    "license_number": "CED-9102341",
    "years_experience": 10,
    "rating": 4.9,
    "email": "dra.navarro@valmont.mx",
    "bio": "Especialista en implantología oral y rehabilitación estética."
  },
  {
    "id": 31,
    "full_name": "Dr. Óscar Villareal",
    "specialty_id": 1,
    "license_number": "CED-8312490",
    "years_experience": 13,
    "rating": 4.9,
    "email": "dr.villareal@valmont.mx",
    "bio": "Especialista en electrofisiología y arritmias cardíacas."
  },
  {
    "id": 32,
    "full_name": "Dra. Renata Esquivel",
    "specialty_id": 2,
    "license_number": "CED-9214098",
    "years_experience": 8,
    "rating": 4.9,
    "email": "dra.esquivel@valmont.mx",
    "bio": "Neumóloga especialista en función pulmonar y rehabilitación post-viral."
  }
];

const DOCTOR_SCHEDULES = [{"id": 1, "doctor_id": 1, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 2, "doctor_id": 1, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 3, "doctor_id": 1, "hospital_id": 1, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 4, "doctor_id": 1, "hospital_id": 4, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 5, "doctor_id": 1, "hospital_id": 4, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 6, "doctor_id": 1, "hospital_id": 4, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 7, "doctor_id": 2, "hospital_id": 2, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 8, "doctor_id": 2, "hospital_id": 2, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 9, "doctor_id": 2, "hospital_id": 2, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 10, "doctor_id": 2, "hospital_id": 6, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 11, "doctor_id": 2, "hospital_id": 6, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 12, "doctor_id": 2, "hospital_id": 6, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 13, "doctor_id": 3, "hospital_id": 3, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 14, "doctor_id": 3, "hospital_id": 3, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 15, "doctor_id": 3, "hospital_id": 5, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 16, "doctor_id": 3, "hospital_id": 5, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 17, "doctor_id": 3, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 18, "doctor_id": 3, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 19, "doctor_id": 4, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 20, "doctor_id": 4, "hospital_id": 1, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 21, "doctor_id": 4, "hospital_id": 4, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 22, "doctor_id": 4, "hospital_id": 4, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 23, "doctor_id": 4, "hospital_id": 6, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 24, "doctor_id": 4, "hospital_id": 6, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 25, "doctor_id": 5, "hospital_id": 2, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 26, "doctor_id": 5, "hospital_id": 2, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 27, "doctor_id": 5, "hospital_id": 3, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 28, "doctor_id": 5, "hospital_id": 3, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 29, "doctor_id": 5, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 30, "doctor_id": 5, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 31, "doctor_id": 6, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 32, "doctor_id": 6, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 33, "doctor_id": 6, "hospital_id": 1, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 34, "doctor_id": 6, "hospital_id": 2, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 35, "doctor_id": 6, "hospital_id": 2, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 36, "doctor_id": 6, "hospital_id": 2, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 37, "doctor_id": 7, "hospital_id": 3, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 38, "doctor_id": 7, "hospital_id": 3, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 39, "doctor_id": 7, "hospital_id": 3, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 40, "doctor_id": 7, "hospital_id": 7, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 41, "doctor_id": 7, "hospital_id": 7, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 42, "doctor_id": 7, "hospital_id": 7, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 43, "doctor_id": 8, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 44, "doctor_id": 8, "hospital_id": 1, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 45, "doctor_id": 8, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 46, "doctor_id": 8, "hospital_id": 2, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 47, "doctor_id": 8, "hospital_id": 6, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 48, "doctor_id": 8, "hospital_id": 6, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 49, "doctor_id": 9, "hospital_id": 7, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 50, "doctor_id": 9, "hospital_id": 7, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 51, "doctor_id": 9, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 52, "doctor_id": 9, "hospital_id": 8, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 53, "doctor_id": 9, "hospital_id": 8, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 54, "doctor_id": 9, "hospital_id": 8, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 55, "doctor_id": 10, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 56, "doctor_id": 10, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 57, "doctor_id": 10, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 58, "doctor_id": 10, "hospital_id": 2, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 59, "doctor_id": 10, "hospital_id": 4, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 60, "doctor_id": 10, "hospital_id": 5, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 61, "doctor_id": 11, "hospital_id": 3, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 62, "doctor_id": 11, "hospital_id": 3, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 63, "doctor_id": 11, "hospital_id": 6, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 64, "doctor_id": 11, "hospital_id": 6, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 65, "doctor_id": 11, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 66, "doctor_id": 11, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 67, "doctor_id": 12, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 68, "doctor_id": 12, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 69, "doctor_id": 12, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 70, "doctor_id": 12, "hospital_id": 2, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 71, "doctor_id": 12, "hospital_id": 3, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 72, "doctor_id": 12, "hospital_id": 6, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 73, "doctor_id": 13, "hospital_id": 4, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 74, "doctor_id": 13, "hospital_id": 4, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 75, "doctor_id": 13, "hospital_id": 5, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 76, "doctor_id": 13, "hospital_id": 5, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 77, "doctor_id": 13, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 78, "doctor_id": 13, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 79, "doctor_id": 14, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 80, "doctor_id": 14, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 81, "doctor_id": 14, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 82, "doctor_id": 14, "hospital_id": 2, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 83, "doctor_id": 14, "hospital_id": 4, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 84, "doctor_id": 14, "hospital_id": 6, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 85, "doctor_id": 15, "hospital_id": 3, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 86, "doctor_id": 15, "hospital_id": 3, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 87, "doctor_id": 15, "hospital_id": 5, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 88, "doctor_id": 15, "hospital_id": 5, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 89, "doctor_id": 15, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 90, "doctor_id": 15, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 91, "doctor_id": 16, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 92, "doctor_id": 16, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 93, "doctor_id": 16, "hospital_id": 3, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 94, "doctor_id": 16, "hospital_id": 3, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 95, "doctor_id": 16, "hospital_id": 4, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 96, "doctor_id": 16, "hospital_id": 5, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 97, "doctor_id": 17, "hospital_id": 6, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 98, "doctor_id": 17, "hospital_id": 6, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 99, "doctor_id": 17, "hospital_id": 7, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 100, "doctor_id": 17, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 101, "doctor_id": 17, "hospital_id": 8, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 102, "doctor_id": 17, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 103, "doctor_id": 18, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 104, "doctor_id": 18, "hospital_id": 1, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 105, "doctor_id": 18, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 106, "doctor_id": 18, "hospital_id": 2, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 107, "doctor_id": 18, "hospital_id": 4, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 108, "doctor_id": 18, "hospital_id": 4, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 109, "doctor_id": 19, "hospital_id": 6, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 110, "doctor_id": 19, "hospital_id": 6, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 111, "doctor_id": 19, "hospital_id": 6, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 112, "doctor_id": 19, "hospital_id": 8, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 113, "doctor_id": 19, "hospital_id": 8, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 114, "doctor_id": 19, "hospital_id": 8, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 115, "doctor_id": 20, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 116, "doctor_id": 20, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 117, "doctor_id": 20, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 118, "doctor_id": 20, "hospital_id": 2, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 119, "doctor_id": 20, "hospital_id": 3, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 120, "doctor_id": 20, "hospital_id": 4, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 121, "doctor_id": 21, "hospital_id": 5, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 122, "doctor_id": 21, "hospital_id": 5, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 123, "doctor_id": 21, "hospital_id": 7, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 124, "doctor_id": 21, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 125, "doctor_id": 21, "hospital_id": 8, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 126, "doctor_id": 21, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 127, "doctor_id": 22, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 128, "doctor_id": 22, "hospital_id": 1, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 129, "doctor_id": 22, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 130, "doctor_id": 22, "hospital_id": 2, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 131, "doctor_id": 22, "hospital_id": 5, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 132, "doctor_id": 22, "hospital_id": 5, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 133, "doctor_id": 23, "hospital_id": 6, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 134, "doctor_id": 23, "hospital_id": 6, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 135, "doctor_id": 23, "hospital_id": 6, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 136, "doctor_id": 23, "hospital_id": 8, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 137, "doctor_id": 23, "hospital_id": 8, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 138, "doctor_id": 23, "hospital_id": 8, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 139, "doctor_id": 24, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 140, "doctor_id": 24, "hospital_id": 1, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 141, "doctor_id": 24, "hospital_id": 3, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 142, "doctor_id": 24, "hospital_id": 3, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 143, "doctor_id": 24, "hospital_id": 7, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 144, "doctor_id": 24, "hospital_id": 7, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 145, "doctor_id": 25, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 146, "doctor_id": 25, "hospital_id": 1, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 147, "doctor_id": 25, "hospital_id": 3, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 148, "doctor_id": 25, "hospital_id": 3, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 149, "doctor_id": 25, "hospital_id": 4, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 150, "doctor_id": 25, "hospital_id": 4, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 151, "doctor_id": 26, "hospital_id": 5, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 152, "doctor_id": 26, "hospital_id": 5, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 153, "doctor_id": 26, "hospital_id": 5, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 154, "doctor_id": 26, "hospital_id": 8, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 155, "doctor_id": 26, "hospital_id": 8, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 156, "doctor_id": 26, "hospital_id": 8, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 157, "doctor_id": 27, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 158, "doctor_id": 27, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 159, "doctor_id": 27, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 160, "doctor_id": 27, "hospital_id": 2, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 161, "doctor_id": 27, "hospital_id": 4, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 162, "doctor_id": 27, "hospital_id": 6, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 163, "doctor_id": 28, "hospital_id": 3, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 164, "doctor_id": 28, "hospital_id": 3, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 165, "doctor_id": 28, "hospital_id": 5, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 166, "doctor_id": 28, "hospital_id": 5, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 167, "doctor_id": 28, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 168, "doctor_id": 28, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 169, "doctor_id": 29, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 170, "doctor_id": 29, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 171, "doctor_id": 29, "hospital_id": 2, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 172, "doctor_id": 29, "hospital_id": 2, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 173, "doctor_id": 29, "hospital_id": 4, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 174, "doctor_id": 29, "hospital_id": 5, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 175, "doctor_id": 30, "hospital_id": 3, "weekday": 1, "start_hour": 9, "end_hour": 16}, {"id": 176, "doctor_id": 30, "hospital_id": 3, "weekday": 3, "start_hour": 9, "end_hour": 16}, {"id": 177, "doctor_id": 30, "hospital_id": 6, "weekday": 2, "start_hour": 9, "end_hour": 16}, {"id": 178, "doctor_id": 30, "hospital_id": 6, "weekday": 4, "start_hour": 9, "end_hour": 16}, {"id": 179, "doctor_id": 30, "hospital_id": 7, "weekday": 5, "start_hour": 9, "end_hour": 16}, {"id": 180, "doctor_id": 30, "hospital_id": 8, "weekday": 6, "start_hour": 9, "end_hour": 16}, {"id": 181, "doctor_id": 31, "hospital_id": 1, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 182, "doctor_id": 31, "hospital_id": 1, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 183, "doctor_id": 31, "hospital_id": 1, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 184, "doctor_id": 31, "hospital_id": 7, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 185, "doctor_id": 31, "hospital_id": 7, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 186, "doctor_id": 31, "hospital_id": 7, "weekday": 6, "start_hour": 10, "end_hour": 16}, {"id": 187, "doctor_id": 32, "hospital_id": 4, "weekday": 1, "start_hour": 9, "end_hour": 15}, {"id": 188, "doctor_id": 32, "hospital_id": 4, "weekday": 3, "start_hour": 9, "end_hour": 15}, {"id": 189, "doctor_id": 32, "hospital_id": 4, "weekday": 5, "start_hour": 9, "end_hour": 15}, {"id": 190, "doctor_id": 32, "hospital_id": 1, "weekday": 2, "start_hour": 10, "end_hour": 16}, {"id": 191, "doctor_id": 32, "hospital_id": 1, "weekday": 4, "start_hour": 10, "end_hour": 16}, {"id": 192, "doctor_id": 32, "hospital_id": 1, "weekday": 6, "start_hour": 10, "end_hour": 16}];

const COUPONS = [
  {
    "id": 1,
    "code": "VALMONT10",
    "description": "10% de descuento adicional en cualquier especialidad",
    "discount_type": "percent",
    "discount_value": 10,
    "max_uses": 500,
    "current_uses": 24,
    "active": true,
    "expires_at": "2027-12-31T23:59:59Z"
  },
  {
    "id": 2,
    "code": "BIENVENIDA15",
    "description": "15% adicional para pacientes de primera consulta",
    "discount_type": "percent",
    "discount_value": 15,
    "max_uses": 300,
    "current_uses": 41,
    "active": true,
    "expires_at": "2027-12-31T23:59:59Z"
  },
  {
    "id": 3,
    "code": "SALUD2026",
    "description": "$250 MXN de bono directo en consultas de especialidad",
    "discount_type": "fixed",
    "discount_value": 250,
    "max_uses": 200,
    "current_uses": 15,
    "active": true,
    "expires_at": "2027-06-30T23:59:59Z"
  },
  {
    "id": 4,
    "code": "VIP20",
    "description": "20% exclusivo programa Valmont Premier",
    "discount_type": "percent",
    "discount_value": 20,
    "max_uses": 100,
    "current_uses": 8,
    "active": true,
    "expires_at": "2027-12-31T23:59:59Z"
  }
];

const INVENTORY = [{"id": 1, "hospital_id": 1, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 84, "min_stock": 40, "unit": "cajas"}, {"id": 2, "hospital_id": 1, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 0, "min_stock": 30, "unit": "cajas"}, {"id": 3, "hospital_id": 1, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 57, "min_stock": 50, "unit": "paquetes"}, {"id": 4, "hospital_id": 1, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 84, "min_stock": 40, "unit": "paquetes"}, {"id": 5, "hospital_id": 1, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 168, "min_stock": 80, "unit": "cajas"}, {"id": 6, "hospital_id": 1, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 22, "min_stock": 50, "unit": "cajas"}, {"id": 7, "hospital_id": 1, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 126, "min_stock": 60, "unit": "frascos"}, {"id": 8, "hospital_id": 1, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 73, "min_stock": 35, "unit": "kits"}, {"id": 9, "hospital_id": 1, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 9, "min_stock": 20, "unit": "litros"}, {"id": 10, "hospital_id": 1, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 28, "min_stock": 25, "unit": "kits"}, {"id": 11, "hospital_id": 2, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 46, "min_stock": 40, "unit": "cajas"}, {"id": 12, "hospital_id": 2, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 63, "min_stock": 30, "unit": "cajas"}, {"id": 13, "hospital_id": 2, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 0, "min_stock": 50, "unit": "paquetes"}, {"id": 14, "hospital_id": 2, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 46, "min_stock": 40, "unit": "paquetes"}, {"id": 15, "hospital_id": 2, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 168, "min_stock": 80, "unit": "cajas"}, {"id": 16, "hospital_id": 2, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 105, "min_stock": 50, "unit": "cajas"}, {"id": 17, "hospital_id": 2, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 27, "min_stock": 60, "unit": "frascos"}, {"id": 18, "hospital_id": 2, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 73, "min_stock": 35, "unit": "kits"}, {"id": 19, "hospital_id": 2, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 42, "min_stock": 20, "unit": "litros"}, {"id": 20, "hospital_id": 2, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 11, "min_stock": 25, "unit": "kits"}, {"id": 21, "hospital_id": 3, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 18, "min_stock": 40, "unit": "cajas"}, {"id": 22, "hospital_id": 3, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 34, "min_stock": 30, "unit": "cajas"}, {"id": 23, "hospital_id": 3, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 105, "min_stock": 50, "unit": "paquetes"}, {"id": 24, "hospital_id": 3, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 0, "min_stock": 40, "unit": "paquetes"}, {"id": 25, "hospital_id": 3, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 92, "min_stock": 80, "unit": "cajas"}, {"id": 26, "hospital_id": 3, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 105, "min_stock": 50, "unit": "cajas"}, {"id": 27, "hospital_id": 3, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 126, "min_stock": 60, "unit": "frascos"}, {"id": 28, "hospital_id": 3, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 15, "min_stock": 35, "unit": "kits"}, {"id": 29, "hospital_id": 3, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 42, "min_stock": 20, "unit": "litros"}, {"id": 30, "hospital_id": 3, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 52, "min_stock": 25, "unit": "kits"}, {"id": 31, "hospital_id": 4, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 84, "min_stock": 40, "unit": "cajas"}, {"id": 32, "hospital_id": 4, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 13, "min_stock": 30, "unit": "cajas"}, {"id": 33, "hospital_id": 4, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 57, "min_stock": 50, "unit": "paquetes"}, {"id": 34, "hospital_id": 4, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 84, "min_stock": 40, "unit": "paquetes"}, {"id": 35, "hospital_id": 4, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 0, "min_stock": 80, "unit": "cajas"}, {"id": 36, "hospital_id": 4, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 57, "min_stock": 50, "unit": "cajas"}, {"id": 37, "hospital_id": 4, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 126, "min_stock": 60, "unit": "frascos"}, {"id": 38, "hospital_id": 4, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 73, "min_stock": 35, "unit": "kits"}, {"id": 39, "hospital_id": 4, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 9, "min_stock": 20, "unit": "litros"}, {"id": 40, "hospital_id": 4, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 52, "min_stock": 25, "unit": "kits"}, {"id": 41, "hospital_id": 5, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 84, "min_stock": 40, "unit": "cajas"}, {"id": 42, "hospital_id": 5, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 63, "min_stock": 30, "unit": "cajas"}, {"id": 43, "hospital_id": 5, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 22, "min_stock": 50, "unit": "paquetes"}, {"id": 44, "hospital_id": 5, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 46, "min_stock": 40, "unit": "paquetes"}, {"id": 45, "hospital_id": 5, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 168, "min_stock": 80, "unit": "cajas"}, {"id": 46, "hospital_id": 5, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 0, "min_stock": 50, "unit": "cajas"}, {"id": 47, "hospital_id": 5, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 69, "min_stock": 60, "unit": "frascos"}, {"id": 48, "hospital_id": 5, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 73, "min_stock": 35, "unit": "kits"}, {"id": 49, "hospital_id": 5, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 42, "min_stock": 20, "unit": "litros"}, {"id": 50, "hospital_id": 5, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 11, "min_stock": 25, "unit": "kits"}, {"id": 51, "hospital_id": 6, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 18, "min_stock": 40, "unit": "cajas"}, {"id": 52, "hospital_id": 6, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 63, "min_stock": 30, "unit": "cajas"}, {"id": 53, "hospital_id": 6, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 105, "min_stock": 50, "unit": "paquetes"}, {"id": 54, "hospital_id": 6, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 18, "min_stock": 40, "unit": "paquetes"}, {"id": 55, "hospital_id": 6, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 92, "min_stock": 80, "unit": "cajas"}, {"id": 56, "hospital_id": 6, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 105, "min_stock": 50, "unit": "cajas"}, {"id": 57, "hospital_id": 6, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 0, "min_stock": 60, "unit": "frascos"}, {"id": 58, "hospital_id": 6, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 40, "min_stock": 35, "unit": "kits"}, {"id": 59, "hospital_id": 6, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 42, "min_stock": 20, "unit": "litros"}, {"id": 60, "hospital_id": 6, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 52, "min_stock": 25, "unit": "kits"}, {"id": 61, "hospital_id": 7, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 84, "min_stock": 40, "unit": "cajas"}, {"id": 62, "hospital_id": 7, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 13, "min_stock": 30, "unit": "cajas"}, {"id": 63, "hospital_id": 7, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 105, "min_stock": 50, "unit": "paquetes"}, {"id": 64, "hospital_id": 7, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 84, "min_stock": 40, "unit": "paquetes"}, {"id": 65, "hospital_id": 7, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 36, "min_stock": 80, "unit": "cajas"}, {"id": 66, "hospital_id": 7, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 57, "min_stock": 50, "unit": "cajas"}, {"id": 67, "hospital_id": 7, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 126, "min_stock": 60, "unit": "frascos"}, {"id": 68, "hospital_id": 7, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 0, "min_stock": 35, "unit": "kits"}, {"id": 69, "hospital_id": 7, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 23, "min_stock": 20, "unit": "litros"}, {"id": 70, "hospital_id": 7, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 52, "min_stock": 25, "unit": "kits"}, {"id": 71, "hospital_id": 8, "item": "Guantes de nitrilo estériles", "category": "Protección", "quantity": 84, "min_stock": 40, "unit": "cajas"}, {"id": 72, "hospital_id": 8, "item": "Cubrebocas N95 quirúrgico", "category": "Protección", "quantity": 63, "min_stock": 30, "unit": "cajas"}, {"id": 73, "hospital_id": 8, "item": "Electrodos para ECG", "category": "Cardiología", "quantity": 22, "min_stock": 50, "unit": "paquetes"}, {"id": 74, "hospital_id": 8, "item": "Boquillas para espirometría", "category": "Neumología", "quantity": 84, "min_stock": 40, "unit": "paquetes"}, {"id": 75, "hospital_id": 8, "item": "Jeringas desechables 5ml", "category": "Insumos Generales", "quantity": 168, "min_stock": 80, "unit": "cajas"}, {"id": 76, "hospital_id": 8, "item": "Catéteres venosos periféricos", "category": "Urgencias", "quantity": 22, "min_stock": 50, "unit": "cajas"}, {"id": 77, "hospital_id": 8, "item": "Solución salina 0.9% 500ml", "category": "Farmacia", "quantity": 69, "min_stock": 60, "unit": "frascos"}, {"id": 78, "hospital_id": 8, "item": "Brackets estéticos autoligables", "category": "Odontología", "quantity": 73, "min_stock": 35, "unit": "kits"}, {"id": 79, "hospital_id": 8, "item": "Gel conductor para ultrasonido", "category": "Imagenología", "quantity": 0, "min_stock": 20, "unit": "litros"}, {"id": 80, "hospital_id": 8, "item": "Reactivos química sanguínea", "category": "Laboratorio", "quantity": 28, "min_stock": 25, "unit": "kits"}];

function buildInitialState() {
  const hash = bcrypt.hashSync('Valmont2026!', 10);
  const today = new Date();
  const addDays = (n) => {
    const d = new Date(today);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  };

  const users = [
    {
      id: 'usr-paciente-001',
      email: 'paciente@valmont.mx',
      password_hash: hash,
      full_name: 'Sofía Ramírez Alcántara',
      phone: '5519823401',
      role: 'paciente',
      doctor_id: null,
      allergies: 'Penicilina',
      medical_notes: 'Control preventivo anual sin complicaciones.'
    },
    {
      id: 'usr-doctor-001',
      email: 'dra.mendoza@valmont.mx',
      password_hash: hash,
      full_name: 'Dra. Laura Mendoza',
      phone: '5552809101',
      role: 'doctor',
      doctor_id: 1,
      allergies: null,
      medical_notes: null
    },
    {
      id: 'usr-admin-001',
      email: 'admin@valmont.mx',
      password_hash: hash,
      full_name: 'Dirección Médica Valmont',
      phone: '5552809100',
      role: 'admin',
      doctor_id: null,
      allergies: null,
      medical_notes: null
    },
    {
      id: 'usr-proveedor-001',
      email: 'proveedor@valmont.mx',
      password_hash: hash,
      full_name: 'Suministros Médicos Premier S.A.',
      phone: '5552928499',
      role: 'proveedor',
      doctor_id: null,
      allergies: null,
      medical_notes: null
    }
  ];

  const appointments = [
    {
      id: 'apt-demo-001',
      code: 'VLM-8492A',
      qr_token: 'VLM-QR-8492A-POLANCO',
      patient_user_id: 'usr-paciente-001',
      patient_name: 'Sofía Ramírez Alcántara',
      patient_email: 'paciente@valmont.mx',
      patient_phone: '5519823401',
      hospital_id: 1,
      specialty_id: 1,
      doctor_id: 1,
      date: addDays(2),
      time: '10:00',
      notes: 'Chequeo cardiológico anual preventivo.',
      status: 'confirmada',
      payment_method: 'online',
      payment_status: 'pagado',
      mp_preference_id: 'SANDBOX-PREF-001',
      mp_payment_id: 'MP-99201844',
      base_price_mxn: 1800,
      online_discount_mxn: 270,
      coupon_code: 'VALMONT10',
      coupon_discount_mxn: 153,
      total_mxn: 1377,
      checked_in: false,
      checked_in_at: null,
      created_at: new Date().toISOString()
    },
    {
      id: 'apt-demo-002',
      code: 'VLM-3105B',
      qr_token: 'VLM-QR-3105B-LINDAVISTA',
      patient_user_id: 'usr-paciente-001',
      patient_name: 'Sofía Ramírez Alcántara',
      patient_email: 'paciente@valmont.mx',
      patient_phone: '5519823401',
      hospital_id: 4,
      specialty_id: 2,
      doctor_id: 4,
      date: addDays(5),
      time: '11:00',
      notes: 'Valoración respiratoria por alergia estacional.',
      status: 'confirmada',
      payment_method: 'online',
      payment_status: 'pagado',
      mp_preference_id: 'SANDBOX-PREF-002',
      mp_payment_id: 'MP-99201899',
      base_price_mxn: 1650,
      online_discount_mxn: 247.5,
      coupon_code: null,
      coupon_discount_mxn: 0,
      total_mxn: 1402.5,
      checked_in: false,
      checked_in_at: null,
      created_at: new Date().toISOString()
    },
    {
      id: 'apt-demo-003',
      code: 'VLM-7741C',
      qr_token: 'VLM-QR-7741C-POLANCO',
      patient_user_id: null,
      patient_name: 'Carlos Eduardo Méndez',
      patient_email: 'carlos.mendez@correo.mx',
      patient_phone: '5541209876',
      hospital_id: 1,
      specialty_id: 1,
      doctor_id: 1,
      date: addDays(0),
      time: '12:00',
      notes: 'Control de presión arterial.',
      status: 'confirmada',
      payment_method: 'online',
      payment_status: 'pagado',
      mp_preference_id: 'SANDBOX-PREF-003',
      mp_payment_id: 'MP-99201911',
      base_price_mxn: 1800,
      online_discount_mxn: 270,
      coupon_code: null,
      coupon_discount_mxn: 0,
      total_mxn: 1530,
      checked_in: true,
      checked_in_at: new Date().toISOString(),
      created_at: new Date().toISOString()
    },
    {
      id: 'apt-demo-004',
      code: 'VLM-6028D',
      qr_token: 'VLM-QR-6028D-SANTAFE',
      patient_user_id: null,
      patient_name: 'Ana Lucía Herrera',
      patient_email: 'ana.herrera@correo.mx',
      patient_phone: '5587321904',
      hospital_id: 2,
      specialty_id: 3,
      doctor_id: 6,
      date: addDays(1),
      time: '11:00',
      notes: 'Estudios de función renal.',
      status: 'confirmada',
      payment_method: 'online',
      payment_status: 'pagado',
      mp_preference_id: 'SANDBOX-PREF-004',
      mp_payment_id: 'MP-99202004',
      base_price_mxn: 1750,
      online_discount_mxn: 262.5,
      coupon_code: 'SALUD2026',
      coupon_discount_mxn: 250,
      total_mxn: 1237.5,
      checked_in: false,
      checked_in_at: null,
      created_at: new Date().toISOString()
    },
    {
      id: 'apt-demo-005',
      code: 'VLM-9514E',
      qr_token: 'VLM-QR-9514E-PEDREGAL',
      patient_user_id: null,
      patient_name: 'Roberto Garza Villarreal',
      patient_email: 'roberto.garza@correo.mx',
      patient_phone: '5539012245',
      hospital_id: 3,
      specialty_id: 6,
      doctor_id: 12,
      date: addDays(3),
      time: '13:00',
      notes: 'Molestia en rodilla derecha tras entrenamiento.',
      status: 'confirmada',
      payment_method: 'hospital',
      payment_status: 'pendiente',
      mp_preference_id: null,
      mp_payment_id: null,
      base_price_mxn: 1600,
      online_discount_mxn: 0,
      coupon_code: null,
      coupon_discount_mxn: 0,
      total_mxn: 1600,
      checked_in: false,
      checked_in_at: null,
      created_at: new Date().toISOString()
    }
  ];

  const clinical_records = [
    {
      id: 'rec-demo-001',
      patient_email: 'paciente@valmont.mx',
      patient_name: 'Sofía Ramírez Alcántara',
      doctor_id: 1,
      hospital_id: 1,
      visit_date: addDays(-45),
      reason: 'Chequeo preventivo cardiovascular',
      diagnosis: 'Ritmo sinusal normal, presión arterial 115/75 mmHg',
      treatment: 'Mantener actividad aeróbica 150 min/semana',
      prescription: 'Omega-3 1000 mg cada 24h por 3 meses. Próxima revisión en 6 meses.',
      notes: 'Electrocardiograma sin alteraciones.',
      created_at: new Date().toISOString()
    },
    {
      id: 'rec-demo-002',
      patient_email: 'carlos.mendez@correo.mx',
      patient_name: 'Carlos Eduardo Méndez',
      doctor_id: 1,
      hospital_id: 1,
      visit_date: addDays(-15),
      reason: 'Seguimiento de hipertensión leve',
      diagnosis: 'Hipertensión arterial estadio 1 controlada',
      treatment: 'Ajuste dietético bajo en sodio y monitoreo matutino',
      prescription: 'Losartán 50 mg vía oral cada 24 horas.',
      notes: 'Buena tolerancia al tratamiento.',
      created_at: new Date().toISOString()
    }
  ];

  return {
    hospitals: HOSPITALS,
    specialties: SPECIALTIES,
    hospital_specialties: HOSPITAL_SPECIALTIES,
    doctors: DOCTORS,
    doctor_schedules: DOCTOR_SCHEDULES,
    coupons: COUPONS,
    inventory: INVENTORY,
    users,
    appointments,
    clinical_records
  };
}

module.exports = {
  HOSPITALS,
  SPECIALTIES,
  HOSPITAL_SPECIALTIES,
  DOCTORS,
  DOCTOR_SCHEDULES,
  COUPONS,
  INVENTORY,
  buildInitialState
};
