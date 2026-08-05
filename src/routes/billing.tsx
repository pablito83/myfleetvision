import { createFileRoute } from "@tanstack/react-router";
import { CreditCard, Truck, Receipt, ShieldCheck, Download, ArrowUpRight } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { billing, kes } from "@/lib/mock-data";

export const Route = createFileRoute("/billing")({
  head: () => ({
    meta: [
      { title: "Billing — JapakGIS Fleet" },
      {
        name: "description",
        content:
          "Subscription plan, tracked vehicles, monthly charges, installation fees and billing history in KES.",
      },
      { property: "og:title", content: "Billing — JapakGIS Fleet" },
      {
        property: "og:description",
        content: "A clear view of what JapakGIS Fleet costs your business each month.",
      },
    ],
  }),
  component: BillingPage,
});

function BillingPage() {
  const monthly = billing.trackedVehicles * billing.pricePerVehicle;

  return (
    <div className="space-y-5 p-4 md:p-6">
      <PageHeader
        title="Billing"
        description="Subscription and invoices for JapakGIS Fleet"
        actions={
          <Button variant="outline" onClick={() => toast.success("Statement downloaded")}>
            <Download className="size-4" /> Statement
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <StatCard label="Current plan" value={billing.plan} icon={ShieldCheck} tone="success" />
        <StatCard label="Tracked vehicles" value={billing.trackedVehicles} icon={Truck} />
        <StatCard
          label="Monthly subscription"
          value={kes(monthly)}
          icon={CreditCard}
          delta={`${kes(billing.pricePerVehicle)} per vehicle`}
        />
        <StatCard label="Next invoice" value={billing.nextInvoiceDate} icon={Receipt} tone="info" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <Card className="p-0">
          <CardHeader className="border-b border-border px-4 py-3">
            <CardTitle className="text-sm">Billing history</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs text-muted-foreground">
                <tr>
                  {["Invoice", "Period", "Vehicles", "Amount", "Date", "Status", ""].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-left font-medium whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {billing.history.map((inv) => (
                  <tr key={inv.id} className="hover:bg-accent/50">
                    <td className="px-4 py-3 font-medium whitespace-nowrap">
                      {inv.id.toUpperCase()}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{inv.period}</td>
                    <td className="px-4 py-3 tabular-nums">{inv.vehicles}</td>
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                      {kes(inv.amountKes)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                      {inv.date}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-success-soft px-2 py-0.5 text-xs font-medium text-success">
                        {inv.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toast("Invoice download is disabled in this prototype")}
                      >
                        Download
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Cost summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">
                  Subscription ({billing.trackedVehicles} × {kes(billing.pricePerVehicle)})
                </span>
                <span className="font-medium tabular-nums">{kes(monthly)}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Tracker installation (one-off)</span>
                <span className="font-medium tabular-nums">
                  {kes(billing.installationPerUnit)} / unit
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Due on {billing.nextInvoiceDate}</span>
                <span className="text-lg font-semibold tabular-nums">{kes(monthly)}</span>
              </div>
              <Button
                className="w-full"
                onClick={() => toast.success("Upgrade request sent to your account manager")}
              >
                <ArrowUpRight className="size-4" /> Upgrade plan
              </Button>
              <p className="text-center text-xs text-muted-foreground">
                Payments powered by SecurePay (coming soon)
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Plan features</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-muted-foreground">
              {[
                "Real-time tracking on all units",
                "Unlimited geofences and alert rules",
                "Driver behaviour scoring",
                "Fuel and maintenance modules",
                "Scheduled email reports",
                "Priority support in Nairobi business hours",
              ].map((f) => (
                <p key={f} className="flex items-start gap-2">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" /> {f}
                </p>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
