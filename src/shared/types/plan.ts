export type PlanExercise={id:string;exerciseId?:string;name:string;sets:number;repsMin:number;repsMax:number;restSeconds:number;targetWeight?:number;notes?:string}
export type PlanDay={id:string;name:string;focus:string;durationMinutes:number;exercises:PlanExercise[]}
export type TrainingPlanV2={id:string;name:string;goal:string;weeks:number;active:boolean;createdAt:string;days:PlanDay[]}
