import { useMemo, useState, type ReactNode } from "react";
import { Check, Fuel, Hexagon, Plus, UserPlus, Wrench } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useFleet } from "@/lib/fleet-store";
import { kes, type Vehicle } from "@/lib/mock-data";

/* ---------------------------------------------------------------- shared */

function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label
        htmlFor={htmlFor}
        className="text-[11px] tracking-wide text-muted-foreground uppercase"
      >
        {label}
      </Label>
      {children}
      {hint ? <p className="text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function StepRail({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 border-b border-border pb-3">
      {steps.map((s, i) => (
        <li key={s} className="flex items-center gap-2">
          <span
            className={cn(
              "grid size-5 place-items-center rounded-full text-[10px] font-semibold",
              i < current
                ? "bg-success text-success-foreground"
                : i === current
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground",
            )}
          >
            {i < current ? <Check className="size-3" /> : i + 1}
          </span>
          <span
            className={cn(
              "text-[11px] whitespace-nowrap",
              i === current ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {s}
          </span>
          {i < steps.length - 1 ? (
            <span className="w-4 border-t border-dashed border-border" />
          ) : null}
        </li>
      ))}
    </ol>
  );
}

const categories: Vehicle["category"][] = [
  "Truck",
  "Pickup",
  "Van",
  "Bus",
  "Saloon",
  "Tanker",
  "Plant",
];

/* ------------------------------------------------------------ add vehicle */

const vehicleSteps = [
  "Identity",
  "Model",
  "Registration",
  "Tracker",
  "Driver",
  "Compliance",
  "Review",
];

export function AddVehicleDialog({ trigger }: { trigger?: ReactNode }) {
  const { addVehicle, drivers } = useFleet();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: "",
    registration: "",
    make: "Isuzu",
    model: "FRR 10T",
    category: "Truck" as Vehicle["category"],
    year: "2022",
    chassis: "",
    device: "",
    sim: "",
    driverId: "none",
    odometer: "0",
    nextServiceDate: "",
    insuranceExpiry: "",
  });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const close = () => {
    setOpen(false);
    setStep(0);
  };

  const canContinue = step !== 2 || form.registration.trim().length >= 6;

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setStep(0);
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="size-4" /> Add vehicle
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Add vehicle</DialogTitle>
          <DialogDescription>
            Register a unit on JapakGIS Fleet. Prototype only — no tracker is contacted.
          </DialogDescription>
        </DialogHeader>

        <StepRail steps={vehicleSteps} current={step} />

        <div className="grid gap-3 sm:grid-cols-2">
          {step === 0 ? (
            <>
              <Field label="Fleet name" htmlFor="v-name">
                <Input
                  id="v-name"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Isuzu FRR 10T"
                />
              </Field>
              <Field label="Year of manufacture" htmlFor="v-year">
                <Input
                  id="v-year"
                  value={form.year}
                  onChange={(e) => set("year", e.target.value)}
                />
              </Field>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <Field label="Make" htmlFor="v-make">
                <Input
                  id="v-make"
                  value={form.make}
                  onChange={(e) => set("make", e.target.value)}
                />
              </Field>
              <Field label="Model" htmlFor="v-model">
                <Input
                  id="v-model"
                  value={form.model}
                  onChange={(e) => set("model", e.target.value)}
                />
              </Field>
              <Field label="Category">
                <Select
                  value={form.category}
                  onValueChange={(v) => set("category", v as Vehicle["category"])}
                >
                  <SelectTrigger aria-label="Vehicle category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <Field label="Registration" htmlFor="v-reg" hint="Kenyan format, e.g. KDA 245M">
                <Input
                  id="v-reg"
                  value={form.registration}
                  onChange={(e) => set("registration", e.target.value.toUpperCase())}
                  placeholder="KDA 245M"
                  className="plate"
                />
              </Field>
              <Field label="Chassis number" htmlFor="v-chassis">
                <Input
                  id="v-chassis"
                  value={form.chassis}
                  onChange={(e) => set("chassis", e.target.value.toUpperCase())}
                  placeholder="JAANPR71L07100482"
                />
              </Field>
              <Field label="Odometer (km)" htmlFor="v-odo">
                <Input
                  id="v-odo"
                  inputMode="numeric"
                  value={form.odometer}
                  onChange={(e) => set("odometer", e.target.value)}
                />
              </Field>
            </>
          ) : null}

          {step === 3 ? (
            <>
              <Field label="Tracker device ID" htmlFor="v-dev" hint="Assigned at installation">
                <Input
                  id="v-dev"
                  value={form.device}
                  onChange={(e) => set("device", e.target.value.toUpperCase())}
                  placeholder="JG-TRK-00421"
                />
              </Field>
              <Field label="SIM / MSISDN" htmlFor="v-sim">
                <Input
                  id="v-sim"
                  value={form.sim}
                  onChange={(e) => set("sim", e.target.value)}
                  placeholder="+254 7xx xxx xxx"
                />
              </Field>
            </>
          ) : null}

          {step === 4 ? (
            <Field label="Assigned driver">
              <Select value={form.driverId} onValueChange={(v) => set("driverId", v)}>
                <SelectTrigger aria-label="Assigned driver">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {drivers.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          ) : null}

          {step === 5 ? (
            <>
              <Field label="Next service date" htmlFor="v-svc">
                <Input
                  id="v-svc"
                  value={form.nextServiceDate}
                  onChange={(e) => set("nextServiceDate", e.target.value)}
                  placeholder="12 Aug 2026"
                />
              </Field>
              <Field label="Insurance expiry" htmlFor="v-ins">
                <Input
                  id="v-ins"
                  value={form.insuranceExpiry}
                  onChange={(e) => set("insuranceExpiry", e.target.value)}
                  placeholder="30 Nov 2026"
                />
              </Field>
            </>
          ) : null}

          {step === 6 ? (
            <dl className="sm:col-span-2 divide-y divide-border rounded-lg border border-border">
              {[
                ["Registration", form.registration || "—"],
                ["Vehicle", `${form.make} ${form.model} (${form.year})`],
                ["Category", form.category],
                ["Tracker", form.device || "Pending installation"],
                ["Driver", drivers.find((d) => d.id === form.driverId)?.name ?? "Unassigned"],
                ["Insurance", form.insuranceExpiry || "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-3 py-2 text-sm">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <DialogFooter className="sm:justify-between">
          <Button variant="ghost" onClick={() => (step === 0 ? close() : setStep((s) => s - 1))}>
            {step === 0 ? "Cancel" : "Back"}
          </Button>
          {step < vehicleSteps.length - 1 ? (
            <Button disabled={!canContinue} onClick={() => setStep((s) => s + 1)}>
              Continue
            </Button>
          ) : (
            <Button
              onClick={() => {
                addVehicle({
                  registration: form.registration || "KDX 000X",
                  name: form.name || `${form.make} ${form.model}`,
                  make: form.make,
                  model: form.model,
                  category: form.category,
                  year: Number(form.year) || 2022,
                  odometer: Number(form.odometer) || 0,
                  driverId: form.driverId === "none" ? null : form.driverId,
                  nextServiceDate: form.nextServiceDate || "—",
                  insuranceExpiry: form.insuranceExpiry || "—",
                });
                toast.success(`${form.registration || "Vehicle"} added to the demo fleet`);
                close();
              }}
            >
              <Check className="size-4" /> Add vehicle
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ----------------------------------------------------------- add fuel entry */

export function AddFuelEntryDialog({
  trigger,
  vehicleId,
}: {
  trigger?: ReactNode;
  vehicleId?: string;
}) {
  const { vehicles, drivers, addFuelEntry } = useFleet();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    vehicleId: vehicleId ?? vehicles[0]?.id ?? "",
    driverId: "none",
    date: "Today",
    station: "Shell Mombasa Road",
    litres: "120",
    price: "192",
    odometer: "",
    payment: "Fleet card",
    notes: "",
  });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const vehicle = vehicles.find((v) => v.id === form.vehicleId);
  const litres = Number(form.litres) || 0;
  const price = Number(form.price) || 0;
  const total = Math.round(litres * price);
  const odo = Number(form.odometer) || 0;

  const anomaly = useMemo(() => {
    if (!vehicle) return null;
    if (vehicle.tankSize && litres > vehicle.tankSize * 1.05)
      return `Litres exceed the ${vehicle.tankSize} L tank capacity for ${vehicle.registration}.`;
    if (odo && odo < vehicle.odometer)
      return `Odometer is lower than the last recorded ${vehicle.odometer.toLocaleString()} km.`;
    if (odo && odo - vehicle.odometer > 2000)
      return "Odometer jump looks unusually large for one refuel interval.";
    return null;
  }, [vehicle, litres, odo]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Fuel className="size-4" /> Add fuel entry
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Record fuel entry</DialogTitle>
          <DialogDescription>Cost is calculated automatically in KES.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Vehicle">
            <Select value={form.vehicleId} onValueChange={(v) => set("vehicleId", v)}>
              <SelectTrigger aria-label="Vehicle">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.registration} — {v.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Driver">
            <Select value={form.driverId} onValueChange={(v) => set("driverId", v)}>
              <SelectTrigger aria-label="Driver">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Unassigned</SelectItem>
                {drivers.map((d) => (
                  <SelectItem key={d.id} value={d.id}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Date & time (EAT)" htmlFor="f-date">
            <Input id="f-date" value={form.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
          <Field label="Station" htmlFor="f-station">
            <Input
              id="f-station"
              value={form.station}
              onChange={(e) => set("station", e.target.value)}
            />
          </Field>
          <Field label="Litres" htmlFor="f-l">
            <Input
              id="f-l"
              inputMode="decimal"
              value={form.litres}
              onChange={(e) => set("litres", e.target.value)}
            />
          </Field>
          <Field label="Price per litre (KES)" htmlFor="f-p">
            <Input
              id="f-p"
              inputMode="decimal"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
            />
          </Field>
          <Field label="Odometer (km)" htmlFor="f-o">
            <Input
              id="f-o"
              inputMode="numeric"
              value={form.odometer}
              onChange={(e) => set("odometer", e.target.value)}
              placeholder={vehicle ? String(vehicle.odometer) : ""}
            />
          </Field>
          <Field label="Payment method">
            <Select value={form.payment} onValueChange={(v) => set("payment", v)}>
              <SelectTrigger aria-label="Payment method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Fleet card", "M-Pesa", "Cash", "Credit account"].map((p) => (
                  <SelectItem key={p} value={p}>
                    {p}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Notes" htmlFor="f-n">
              <Textarea
                id="f-n"
                rows={2}
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Receipt number, attendant, route context…"
              />
            </Field>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-lg border border-border bg-secondary/50 px-3 py-2">
          <span className="text-[11px] tracking-wide text-muted-foreground uppercase">
            Calculated total
          </span>
          <span className="figure-num text-lg font-semibold">{kes(total)}</span>
        </div>

        {anomaly ? (
          <p className="rounded-lg border border-critical/40 bg-critical-soft/50 px-3 py-2 text-xs text-critical">
            Flagged for review: {anomaly}
          </p>
        ) : null}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              const previous = vehicle?.odometer ?? 0;
              const distance = odo && odo > previous ? odo - previous : litres * 3.4;
              addFuelEntry({
                vehicleId: form.vehicleId,
                driverId: form.driverId === "none" ? null : form.driverId,
                date: form.date,
                station: form.station,
                litres,
                costKes: total,
                odometer: odo || previous,
                efficiency: +(distance / Math.max(litres, 1)).toFixed(1),
                anomaly: Boolean(anomaly),
              });
              toast.success(`Fuel entry recorded — ${kes(total)}`);
              setOpen(false);
            }}
          >
            Save entry
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------- schedule service */

export function ScheduleServiceDialog({
  trigger,
  vehicleId,
}: {
  trigger?: ReactNode;
  vehicleId?: string;
}) {
  const { vehicles, scheduleService } = useFleet();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    vehicleId: vehicleId ?? vehicles[0]?.id ?? "",
    type: "Full service",
    dueDate: "",
    dueKm: "",
    provider: "Simba Corp Workshop",
    cost: "48000",
    downtime: "1",
    notes: "",
    reminder: true,
  });
  const set = (k: keyof typeof form, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }) as typeof form);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Wrench className="size-4" /> Schedule service
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Schedule service</DialogTitle>
          <DialogDescription>
            Adds a workshop booking to the maintenance plan for this prototype.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Vehicle">
            <Select value={form.vehicleId} onValueChange={(v) => set("vehicleId", v)}>
              <SelectTrigger aria-label="Vehicle">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((v) => (
                  <SelectItem key={v.id} value={v.id}>
                    {v.registration} — {v.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Service type">
            <Select value={form.type} onValueChange={(v) => set("type", v)}>
              <SelectTrigger aria-label="Service type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[
                  "Full service",
                  "Oil & filter",
                  "Brake overhaul",
                  "Tyre replacement",
                  "Suspension repair",
                  "Inspection & compliance",
                ].map((t) => (
                  <SelectItem key={t} value={t}>
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Due date" htmlFor="s-date">
            <Input
              id="s-date"
              value={form.dueDate}
              onChange={(e) => set("dueDate", e.target.value)}
              placeholder="18 Aug 2026"
            />
          </Field>
          <Field label="Odometer threshold (km)" htmlFor="s-km">
            <Input
              id="s-km"
              inputMode="numeric"
              value={form.dueKm}
              onChange={(e) => set("dueKm", e.target.value)}
              placeholder="192000"
            />
          </Field>
          <Field label="Service provider" htmlFor="s-prov">
            <Input
              id="s-prov"
              value={form.provider}
              onChange={(e) => set("provider", e.target.value)}
            />
          </Field>
          <Field label="Estimated cost (KES)" htmlFor="s-cost">
            <Input
              id="s-cost"
              inputMode="numeric"
              value={form.cost}
              onChange={(e) => set("cost", e.target.value)}
            />
          </Field>
          <Field label="Expected downtime (days)" htmlFor="s-down">
            <Input
              id="s-down"
              inputMode="numeric"
              value={form.downtime}
              onChange={(e) => set("downtime", e.target.value)}
            />
          </Field>
          <div className="flex items-end gap-3 pb-1">
            <Switch
              id="s-rem"
              checked={form.reminder}
              onCheckedChange={(c) => set("reminder", c)}
              aria-label="Send reminder"
            />
            <Label htmlFor="s-rem" className="text-sm">
              Remind 3 days before
            </Label>
          </div>
          <div className="sm:col-span-2">
            <Field label="Notes" htmlFor="s-notes">
              <Textarea
                id="s-notes"
                rows={2}
                value={form.notes}
                onChange={(e) => set("notes", e.target.value)}
                placeholder="Reported symptoms, parts to order…"
              />
            </Field>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              const v = vehicles.find((x) => x.id === form.vehicleId);
              scheduleService({
                vehicleId: form.vehicleId,
                type: form.type,
                provider: form.provider,
                dueDate: form.dueDate || "Next week",
                dueKm: Number(form.dueKm) || (v?.odometer ?? 0) + 5000,
                status: "Upcoming",
                costKes: Number(form.cost) || 0,
                downtimeDays: Number(form.downtime) || 1,
                notes: form.notes || "Scheduled from the maintenance workspace.",
              });
              toast.success(`${form.type} booked for ${v?.registration ?? "vehicle"}`);
              setOpen(false);
            }}
          >
            Book service
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* -------------------------------------------------------- create geofence */

const geofenceSteps = ["Boundary", "Area", "Vehicles", "Alerts", "Review"];

export function CreateGeofenceDialog({ trigger }: { trigger?: ReactNode }) {
  const { addGeofence, vehicles } = useFleet();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    shape: "Circular",
    name: "Nairobi Warehouse",
    type: "Depot",
    area: "Industrial Area",
    radius: "1.0",
    vehicles: "All tracked units",
    entry: true,
    exit: true,
    days: "Mon – Sat",
    hours: "06:00 – 20:00 EAT",
  });
  const set = (k: keyof typeof form, v: string | boolean) =>
    setForm((f) => ({ ...f, [k]: v }) as typeof form);

  const close = () => {
    setOpen(false);
    setStep(0);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setStep(0);
      }}
    >
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <Plus className="size-4" /> Create geofence
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Create geofence</DialogTitle>
          <DialogDescription>
            Define a zone that raises entry, exit and dwell notifications.
          </DialogDescription>
        </DialogHeader>

        <StepRail steps={geofenceSteps} current={step} />

        <div className="grid gap-3 sm:grid-cols-2">
          {step === 0 ? (
            <>
              <Field label="Boundary type">
                <Select value={form.shape} onValueChange={(v) => set("shape", v)}>
                  <SelectTrigger aria-label="Boundary type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Circular">Circular</SelectItem>
                    <SelectItem value="Polygon">Polygon</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Radius (km)" htmlFor="g-r">
                <Input
                  id="g-r"
                  value={form.radius}
                  onChange={(e) => set("radius", e.target.value)}
                />
              </Field>
              <div className="relative sm:col-span-2 grid h-32 place-items-center overflow-hidden rounded-lg border border-dashed border-border bg-secondary/40">
                <div className="contour absolute inset-0 opacity-60" />
                <div className="relative flex items-center gap-2 text-xs text-muted-foreground">
                  <Hexagon className="size-4 text-success" />
                  {form.shape} boundary drawn on the Nairobi map (prototype)
                </div>
              </div>
            </>
          ) : null}

          {step === 1 ? (
            <>
              <Field label="Geofence name" htmlFor="g-n">
                <Input id="g-n" value={form.name} onChange={(e) => set("name", e.target.value)} />
              </Field>
              <Field label="Zone type">
                <Select value={form.type} onValueChange={(v) => set("type", v)}>
                  <SelectTrigger aria-label="Zone type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {["Depot", "Customer site", "Restricted", "Corridor"].map((t) => (
                      <SelectItem key={t} value={t}>
                        {t}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Location">
                <Select value={form.area} onValueChange={(v) => set("area", v)}>
                  <SelectTrigger aria-label="Location">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[
                      "Industrial Area",
                      "Ruiru",
                      "Athi River",
                      "Thika",
                      "Westlands",
                      "Nairobi CBD",
                      "Kiambu",
                    ].map((a) => (
                      <SelectItem key={a} value={a}>
                        {a}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </>
          ) : null}

          {step === 2 ? (
            <Field label="Assigned vehicles" hint={`${vehicles.length} units tracked`}>
              <Select value={form.vehicles} onValueChange={(v) => set("vehicles", v)}>
                <SelectTrigger aria-label="Assigned vehicles">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All tracked units">All tracked units</SelectItem>
                  <SelectItem value="Trucks only">Trucks only</SelectItem>
                  <SelectItem value="Delivery vans">Delivery vans</SelectItem>
                  <SelectItem value="Selected units">Selected units</SelectItem>
                </SelectContent>
              </Select>
            </Field>
          ) : null}

          {step === 3 ? (
            <>
              <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2 sm:col-span-2">
                <Label htmlFor="g-entry" className="text-sm">
                  Alert on entry
                </Label>
                <Switch
                  id="g-entry"
                  checked={form.entry}
                  onCheckedChange={(c) => set("entry", c)}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2 sm:col-span-2">
                <Label htmlFor="g-exit" className="text-sm">
                  Alert on exit
                </Label>
                <Switch id="g-exit" checked={form.exit} onCheckedChange={(c) => set("exit", c)} />
              </div>
              <Field label="Active days" htmlFor="g-d">
                <Input id="g-d" value={form.days} onChange={(e) => set("days", e.target.value)} />
              </Field>
              <Field label="Active hours" htmlFor="g-h">
                <Input id="g-h" value={form.hours} onChange={(e) => set("hours", e.target.value)} />
              </Field>
            </>
          ) : null}

          {step === 4 ? (
            <dl className="sm:col-span-2 divide-y divide-border rounded-lg border border-border">
              {[
                ["Name", form.name],
                ["Boundary", `${form.shape} · ${form.radius} km`],
                ["Type", form.type],
                ["Location", form.area],
                ["Vehicles", form.vehicles],
                [
                  "Alerts",
                  [form.entry ? "Entry" : null, form.exit ? "Exit" : null]
                    .filter(Boolean)
                    .join(" & ") || "None",
                ],
                ["Schedule", `${form.days} · ${form.hours}`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center justify-between gap-4 px-3 py-2 text-sm">
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>

        <DialogFooter className="sm:justify-between">
          <Button variant="ghost" onClick={() => (step === 0 ? close() : setStep((s) => s - 1))}>
            {step === 0 ? "Cancel" : "Back"}
          </Button>
          {step < geofenceSteps.length - 1 ? (
            <Button onClick={() => setStep((s) => s + 1)}>Continue</Button>
          ) : (
            <Button
              onClick={() => {
                addGeofence({
                  name: form.name,
                  type: form.type as "Depot",
                  area: form.area,
                  radiusKm: Number(form.radius) || 1,
                  vehiclesInside: 0,
                  events24h: 0,
                  active: true,
                  x: 30 + Math.round(Math.random() * 40),
                  y: 25 + Math.round(Math.random() * 40),
                  r: 6,
                });
                toast.success(`${form.name} geofence created`);
                close();
              }}
            >
              <Check className="size-4" /> Save geofence
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ------------------------------------------------------------- add driver */

export function AddDriverDialog({ trigger }: { trigger?: ReactNode }) {
  const { addDriver, vehicles } = useFleet();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "+254 7",
    licenceNo: "",
    licenceExpiry: "",
    vehicleId: "none",
  });
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button>
            <UserPlus className="size-4" /> Add driver
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add driver</DialogTitle>
          <DialogDescription>Adds a driver to the demonstration roster.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Full name" htmlFor="d-n">
            <Input
              id="d-n"
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Brian Otieno"
            />
          </Field>
          <Field label="Phone" htmlFor="d-p">
            <Input id="d-p" value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </Field>
          <Field label="Licence number" htmlFor="d-l">
            <Input
              id="d-l"
              value={form.licenceNo}
              onChange={(e) => set("licenceNo", e.target.value.toUpperCase())}
              placeholder="DL-2291884"
            />
          </Field>
          <Field label="Licence expiry" htmlFor="d-e">
            <Input
              id="d-e"
              value={form.licenceExpiry}
              onChange={(e) => set("licenceExpiry", e.target.value)}
              placeholder="14 Mar 2027"
            />
          </Field>
          <div className="sm:col-span-2">
            <Field label="Assign vehicle">
              <Select value={form.vehicleId} onValueChange={(v) => set("vehicleId", v)}>
                <SelectTrigger aria-label="Assign vehicle">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Unassigned</SelectItem>
                  {vehicles.map((v) => (
                    <SelectItem key={v.id} value={v.id}>
                      {v.registration} — {v.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={form.name.trim().length < 3}
            onClick={() => {
              addDriver({
                name: form.name,
                phone: form.phone,
                licenceNo: form.licenceNo,
                licenceExpiry: form.licenceExpiry,
                vehicleId: form.vehicleId === "none" ? null : form.vehicleId,
              });
              toast.success(`${form.name} added to the roster`);
              setOpen(false);
            }}
          >
            Save driver
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
