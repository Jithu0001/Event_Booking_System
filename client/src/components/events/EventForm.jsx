import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import FormField from "../ui/FormField";
import Button from "../ui/Button";
import { fromDateTimeLocal, toDateTimeLocal } from "../../utils/format";
import { soldSeats } from "../../utils/events";

const blank = { eventCode: "", title: "", description: "", venue: "", date: "", price: "", totalSeats: "", availableSeats: "" };

export const toFormValues = (e) => ({
  eventCode: e.eventCode, title: e.title, description: e.description, venue: e.venue,
  date: toDateTimeLocal(e.date), price: String(e.price), totalSeats: String(e.totalSeats), availableSeats: String(e.availableSeats),
});

// Build the PATCH body: only fields that changed (the API rejects unknown fields,
// does not accept eventCode on update, and needs at least one field).
export function buildUpdatePayload(initial, values) {
  const out = {};
  const text = (k) => { if (values[k].trim() !== initial[k]) out[k] = values[k].trim(); };
  ["title", "description", "venue"].forEach(text);
  if (values.date !== initial.date) out.date = fromDateTimeLocal(values.date);
  ["price", "totalSeats", "availableSeats"].forEach((k) => { if (Number(values[k]) !== Number(initial[k])) out[k] = Number(values[k]); });
  return out;
}

export function buildCreatePayload(values) {
  return {
    eventCode: values.eventCode.trim().toUpperCase(),
    title: values.title.trim(),
    description: values.description.trim(),
    venue: values.venue.trim(),
    date: fromDateTimeLocal(values.date),
    price: Number(values.price),
    totalSeats: Number(values.totalSeats),
    availableSeats: Number(values.availableSeats),
  };
}

const required = (msg) => (v) => v.trim().length > 0 || msg;
const wholeNumber = (label, min) => (v) => {
  if (String(v).trim() === "") return `Enter ${label}.`;
  const n = Number(v);
  if (!Number.isInteger(n)) return `${label[0].toUpperCase()}${label.slice(1)} must be a whole number.`;
  return n >= min || `${label[0].toUpperCase()}${label.slice(1)} must be at least ${min}.`;
};

export default function EventForm({ mode, event, onSubmit, serverErrors = {} }) {
  const navigate = useNavigate();
  const initial = useMemo(() => (event ? toFormValues(event) : blank), [event]);
  const { register, handleSubmit, watch, setValue, setError, getValues, reset, formState: { errors, isSubmitting, dirtyFields } } = useForm({ defaultValues: initial });

  useEffect(() => { reset(initial); }, [initial, reset]);
  useEffect(() => {
    Object.entries(serverErrors).forEach(([field, message]) => setError(field, { type: "server", message }));
  }, [serverErrors, setError]);

  // When creating, available seats follow total seats until the admin edits them.
  const total = watch("totalSeats");
  useEffect(() => {
    if (mode === "create" && !dirtyFields.availableSeats) setValue("availableSeats", total, { shouldValidate: false });
  }, [mode, total, dirtyFields.availableSeats, setValue]);

  const sold = event ? soldSeats(event) : 0;
  const submit = (values) => onSubmit(values, initial);

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-8">
      <fieldset className="grid gap-5 sm:grid-cols-2">
        <legend className="mb-4 text-xl font-bold">Event details</legend>
        <FormField label="Event code" disabled={mode === "edit"} hint={mode === "edit" ? "The code can't be changed after the event is created." : "Short unique code, e.g. SUMMER-24. Saved in capitals."}
          error={errors.eventCode?.message} autoComplete="off"
          {...register("eventCode", { validate: required("Enter an event code.") })} />
        <FormField label="Event name" error={errors.title?.message} {...register("title", { validate: required("Enter the event name.") })} />
        <FormField as="textarea" className="sm:col-span-2" label="Description" error={errors.description?.message} hint="What people should know before they book."
          {...register("description", { validate: required("Add a short description.") })} />
        <FormField label="Venue" error={errors.venue?.message} {...register("venue", { validate: required("Enter the venue.") })} />
        <FormField label="Date and time" type="datetime-local" error={errors.date?.message}
          {...register("date", {
            required: "Choose the date and time.",
            validate: (v) => mode === "edit" || new Date(v).getTime() > Date.now() || "Choose a date and time in the future.",
          })} />
      </fieldset>

      <fieldset className="grid gap-5 sm:grid-cols-3">
        <legend className="mb-4 text-xl font-bold">Tickets</legend>
        <FormField label="Ticket price" type="number" inputMode="decimal" min="0" step="any" error={errors.price?.message}
          {...register("price", { validate: (v) => (String(v).trim() === "" ? "Enter a ticket price." : Number(v) >= 0 || "Price can't be negative.") })} />
        <FormField label="Total seats" type="number" inputMode="numeric" min="1" step="1" error={errors.totalSeats?.message}
          {...register("totalSeats", { validate: wholeNumber("total seats", 1) })} />
        <FormField label="Seats available" type="number" inputMode="numeric" min="0" step="1" error={errors.availableSeats?.message}
          hint={mode === "edit" ? `${sold} sold so far. Available seats should stay at total minus sold.` : "Starts equal to total seats."}
          {...register("availableSeats", {
            validate: (v) => {
              const base = wholeNumber("available seats", 0)(v);
              if (base !== true) return base;
              return Number(v) <= Number(getValues("totalSeats")) || "Available seats can't exceed total seats.";
            },
          })} />
      </fieldset>

      <div className="flex flex-col-reverse gap-2 border-t border-line pt-6 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={() => navigate("/admin/events")} disabled={isSubmitting}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{mode === "edit" ? (isSubmitting ? "Saving" : "Save changes") : (isSubmitting ? "Creating" : "Create event")}</Button>
      </div>
    </form>
  );
}
