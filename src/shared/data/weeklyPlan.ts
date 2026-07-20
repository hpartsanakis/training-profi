export type TrainingDay={day:string;title:string;duration:string;pulse?:string;exercises:string[]}
export const weeklyPlan:TrainingDay[]=[
{day:'Montag',title:'Oberkörper A',duration:'60–75 Min.',pulse:'105–120 bpm',exercises:['15 Min. Crosstrainer','Brustpresse','Latzug','Rudern','Schulterpresse','Reverse Butterfly','Bizepscurls','Trizepsdrücken','10 Min. Dehnen']},
{day:'Dienstag',title:'Unterkörper',duration:'60–75 Min.',pulse:'105–120 bpm',exercises:['15 Min. Fahrrad','Beinpresse','Beinbeuger','Beinstrecker','Wadenheben','Abduktion','Adduktion','Plank','Bird Dog','Dead Bug','10 Min. Dehnen']},
{day:'Mittwoch',title:'Herztag',duration:'50–60 Min.',pulse:'110–120 bpm',exercises:['30–40 Min. Crosstrainer','20 Min. Dehnen','Mobilität','Faszienrolle','Kein Krafttraining']},
{day:'Donnerstag',title:'Oberkörper B',duration:'60–75 Min.',exercises:['15 Min. Aufwärmen','Schrägbank-Brustpresse','Rudern eng','Latziehen neutral','Seitheben','Face Pull','Hammer Curls','Trizeps Seil','Je 2 Sätze, 12–15 Wdh.']},
{day:'Freitag',title:'Ganzkörper',duration:'55–70 Min.',exercises:['Leichte Gewichte','Brustmaschine','Rückenmaschine','Beinmaschine','Schultermaschine','Bauchmaschine','Je 2 Sätze, 12 Wdh.','15 Min. Laufband']},
{day:'Samstag',title:'Cardio & Stretching',duration:'65 Min.',exercises:['45 Min. Cardio','Crosstrainer, Fahrrad oder Laufband','20 Min. Stretching']},
{day:'Sonntag',title:'Aktive Erholung',duration:'45–60 Min.',exercises:['Spaziergang','Leichtes Dehnen','Lockere Mobilität']}
]
