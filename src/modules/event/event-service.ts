import { Conflict } from "../../shared/utils/appErrors.js";
import type { IEvent } from "./domain/event-interface.js";
import Event from "./infrastructure/event.js";

class EventService {
  create = async (data: IEvent) => {
    const existSlug = await Event.findOne({ slug: data.slug });
    if (existSlug) throw new Conflict("Slug não disponível.");

    await Event.create(data);
    return data;
  };

  list = async () => {
    const events = await Event.find();
    return events;
  };
}

export default new EventService();
