"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useLoad } from "@/hooks/use-load";
import { getFilters } from "@/lib/auction-api";
import { formatMakeLabel } from "@/features/auction/auction-utils";
import { formatDay } from "@/lib/format";

const loadFilters = () => getFilters();

/** Search on the home page. It opens the auction page with the choices filled in. */
export default function LotSearch() {
  const router = useRouter();
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [date, setDate] = useState("");
  const filters = useLoad(loadFilters);
  const loadModels = useCallback(async () => (make ? (await getFilters([make])).models : []), [make]);
  const models = useLoad(loadModels);

  function search(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams();
    if (make) params.set("make", make);
    if (model) params.set("model", model);
    if (date) params.set("date", date);
    const query = params.toString();
    router.push(`/vehicles/auction${query ? `?${query}` : ""}`);
  }

  return (
    <form onSubmit={search} className="panel grid gap-4 border-chrome p-5 sm:grid-cols-2">
      <label className="field">
        Make
        <select className="control" value={make} onChange={(event) => { setMake(event.target.value); setModel(""); }}>
          <option value="">{filters.loading ? "Loading…" : "All makes"}</option>
          {filters.data?.makes.map((option) => <option key={option} value={option}>{formatMakeLabel(option)}</option>)}
        </select>
      </label>
      <label className="field">
        Model
        <select className="control" value={model} disabled={!make || models.loading} onChange={(event) => setModel(event.target.value)}>
          <option value="">{!make ? "Choose a make first" : models.loading ? "Loading…" : "All models"}</option>
          {models.data?.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
      <label className="field">
        Auction day
        <select className="control" value={date} onChange={(event) => setDate(event.target.value)}>
          <option value="">{make ? "Any day" : "Next auction day"}</option>
          {filters.data?.dates.map((option) => <option key={option} value={option}>{formatDay(option)}</option>)}
        </select>
      </label>
      <button type="submit" className="btn btn-red self-end">Search auctions</button>
    </form>
  );
}
