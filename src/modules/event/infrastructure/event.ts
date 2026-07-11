import { Schema, model } from "mongoose";
import type { IEvent } from "../domain/event-interface.js";

const EventSchema = new Schema<IEvent>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, trim: true },
    event_date: { type: Date, default: new Date() },
  },
  { timestamps: true, versionKey: false },
);

const Event = model("Event", EventSchema);
export default Event;
