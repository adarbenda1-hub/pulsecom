/** תבניות טיוטה בעברית. בשלב זה אין מודל שפה: הטקסט נבנה מהנתונים בלבד */

export function praiseDraft(firstName: string, monthlyWorkouts: number): string {
  return `${firstName}, חזרת! כבר ${monthlyWorkouts} אימונים החודש. שמחים לראות אותך שוב בקבוצה, ושנמשיך ביחד.`
}

export function personalDraft(firstName: string): string {
  return `היי ${firstName}, התגעגענו אליך בחדר. יש מקום בשיעור של שבע בבוקר השבוע, רוצה שנשריין לך?`
}

export function thanksDraft(referrerFirstName: string, leadFirstName: string): string {
  return `תודה ${referrerFirstName}! תודה שהפנית את ${leadFirstName} אלינו. נשמח לקבל אותו בחום.`
}

/** הודעה למי שהפסיק לשתף. הטקסט נערך לפני השליחה */
export function checkInDraft(firstName: string): string {
  return `היי ${firstName}, ראינו שלא שיתפת מזמן, הכול בסדר? מחכים לך באימון.`
}

/** תודה קצרה למי ששיתף */
export function shortThanksDraft(firstName: string): string {
  return `היי ${firstName}, תודה ששיתפת. זה עושה לנו את היום.`
}

/** הודעה לליד חדש, אחרי שהשאיר פרטים */
export function leadWelcomeDraft(leadFirstName: string, referrerFirstName: string): string {
  return `היי ${leadFirstName}, קיבלנו את הפרטים שלך מ-${referrerFirstName}. נשמח לקבוע לך אימון ניסיון, מתי נוח לך השבוע?`
}
