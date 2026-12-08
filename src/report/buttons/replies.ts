export type Attachment = "under the last entry" | "above later entries" | "nowhere";

export interface Replies {
  attach(markdown: string): Attachment;
}
