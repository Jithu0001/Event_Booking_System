import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import EventForm, { buildCreatePayload, buildUpdatePayload } from "../../components/events/EventForm";
import PageHeader from "../../components/ui/PageHeader";
import Skeleton from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/States";
import { CircleAlert } from "lucide-react";
import useAsync from "../../hooks/useAsync";
import useDocumentTitle from "../../hooks/useDocumentTitle";
import { useToast } from "../../context/ToastContext";
import { createEvent, getEvent, updateEvent } from "../../api/eventsApi";
import { parseApiError } from "../../utils/errors";

export default function EventEditorPage({ mode }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [apiError, setApiError] = useState(null);
  const [serverErrors, setServerErrors] = useState({});
  useDocumentTitle(mode === "edit" ? "Edit event" : "Create event");

  const { data: event, error, loading, reload } = useAsync(
    () => (mode === "edit" ? getEvent(id) : Promise.resolve(null)),
    [mode, id]
  );

  const onSubmit = async (values, initial) => {
    setApiError(null);
    setServerErrors({});
    try {
      if (mode === "edit") {
        const payload = buildUpdatePayload(initial, values);
        if (Object.keys(payload).length === 0) {
          toast.info("There's nothing to save. No fields were changed.");
          return;
        }
        await updateEvent(id, payload);
        toast.success("Event updated.");
      } else {
        await createEvent(buildCreatePayload(values));
        toast.success("Event created.");
      }
      navigate("/admin/events");
    } catch (e) {
      const parsed = parseApiError(e);
      if (parsed.status === 409) setServerErrors({ eventCode: "An event with this code already exists. Use a different code." });
      setApiError(parsed);
    }
  };

  const back = <Link to="/admin/events" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={16} aria-hidden="true" /> Manage events</Link>;

  if (mode === "edit" && loading) return <>{back}<div role="status" aria-label="Loading event"><Skeleton className="h-96 w-full max-w-3xl" /></div></>;
  if (mode === "edit" && error) {
    const missing = error.status === 404 || error.status === 400;
    return <>{back}<ErrorState error={missing ? { message: "This event doesn't exist, or it was deleted." } : error} title={missing ? "Event not found" : "We couldn't load this event"} onRetry={missing ? undefined : reload} /></>;
  }

  return (
    <>
      {back}
      <PageHeader title={mode === "edit" ? `Edit ${event.title}` : "Create an event"}>
        {mode === "edit" ? "Change what you need. Only the fields you edit are saved." : "Add an event and open it for booking."}
      </PageHeader>
      <div className="max-w-3xl rounded-panel border border-line bg-paper p-5 sm:p-7">
        {apiError && (
          <div role="alert" className="mb-6 flex items-start gap-2.5 rounded-panel bg-stop-wash px-4 py-3 text-stop">
            <CircleAlert size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-medium">{apiError.message}</p>
              {apiError.details.length > 0 && <ul className="mt-1 list-disc pl-5 text-sm">{apiError.details.map((d) => <li key={d}>{d}</li>)}</ul>}
            </div>
          </div>
        )}
        <EventForm mode={mode} event={event} onSubmit={onSubmit} serverErrors={serverErrors} />
      </div>
    </>
  );
}
