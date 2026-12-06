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
