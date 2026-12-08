export type Attachment = "under the last entry" | "nowhere";

export interface Replies {
  attach(markdown: string): Attachment;
}
