import payload from './content.json'
export interface Activity {
 id:string;bookId:string;order:number;title:string;gradeBand:string;minGrade:number;subjects:string[];skill:string;minutes:number;instructions:string[];task:string;answerKey:string;traceText:string;altText:string;artworkSvg:string;printableSvg:string;a4Svg:string;outlineSvg?:string;a4OutlineSvg?:string;pdfPage:number;regions:{id:string;label:string}[];safetyNote:string;assetPath?:string;storyBeat?:string
}
export interface ActivityBook {id:string;title:string;gradeBand:string;pageIds:string[];coverSvg:string;keySvg:string;a4CoverSvg:string;a4KeySvg:string;pdfRange:number[];keySvgs?:string[];a4KeySvgs?:string[];story?:string}
export const ACTIVITIES=payload.pages as Activity[]
export const BOOKS=payload.books as ActivityBook[]
export const activityById=(id:string)=>ACTIVITIES.find(p=>p.id===id)
export const bookById=(id:string)=>BOOKS.find(p=>p.id===id)
export const subjectNames=Object.fromEntries(payload.subjects.map(s=>[s.id,s.name]))
