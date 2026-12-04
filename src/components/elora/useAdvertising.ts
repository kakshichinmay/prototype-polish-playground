import { useCallback, useRef, useState } from "react";
import { AD_FORMATS, attributeOrder, initialCampaigns, type AdEvent, type AdFormat, type AdOrder, type Campaign } from "./advertising";
import type { PairedRecord } from "./AdConsole";

export function useAdvertising() {
  const [enabled, setEnabled] = useState(true);
  const [campaigns, setCampaigns] = useState(initialCampaigns);
  const [events, setEvents] = useState<AdEvent[]>([]);
  const [orders, setOrders] = useState<AdOrder[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [personalisation, setPersonalisation] = useState(false);
  const [records, setRecords] = useState<PairedRecord[]>([]);
  const [assignment, setAssignment] = useState<{ participant: string; order: PairedRecord["order"] } | null>(null);
  const ledger = useRef<AdEvent[]>([]);
  const seen = useRef(new Set<string>());
  const orderIds = useRef(new Set<string>());
  const record = useCallback((campaign: Campaign, type: AdEvent["type"], slot: string, price = 0) => {
    if (!enabled && (type === "click" || type === "impression")) return false;
    const now = Date.now();
    const key = `${slot}:${type}`;
    if (seen.current.has(key)) return false;
    if (type === "click" && ledger.current.some(e => e.type === "click" && e.campaignId === campaign.id && now - e.at < 30_000)) return false;
    const spent = ledger.current.filter(e => e.campaignId === campaign.id).reduce((sum, e) => sum + e.cost, 0);
    const cost = type === "impression" && AD_FORMATS[campaign.format].billing === "CPM" ? price / 1000 : type === "click" && AD_FORMATS[campaign.format].billing === "CPC" ? price : 0;
    if (spent + cost > campaign.budget) return false;
    if (type === "impression") {
      const today = new Date(now).toISOString().slice(0, 10);
      const count = ledger.current.filter(e => e.type === "impression" && new Date(e.at).toISOString().slice(0, 10) === today && campaigns.find(c => c.id === e.campaignId)?.format === campaign.format).length;
      if (count >= AD_FORMATS[campaign.format].cap) return false;
    }
    seen.current.add(key);
    const event: AdEvent = { campaignId: campaign.id, productId: campaign.productId, type, at: now, cost };
    ledger.current = [...ledger.current, event];
    setEvents(ledger.current);
    return true;
  }, [enabled, campaigns]);
  const dismiss = (campaign: Campaign, slot: string, report: boolean) => {
    record(campaign, report ? "report" : "hide", slot);
    setHidden(h => [...h, campaign.id]);
  };
  const placeOrder = (id: string, cart: { id: number; qty: number }[]) => {
    if (orderIds.current.has(id)) return;
    orderIds.current.add(id);
    setOrders(o => [...o, attributeOrder(id, cart, ledger.current, Date.now())]);
  };
  const snapshot = useCallback(() => ledger.current, []);
  return { enabled, setEnabled, campaigns, setCampaigns, events, orders, hidden, personalisation, setPersonalisation, records, setRecords, assignment, setAssignment,
    record, dismiss, placeOrder, restore: () => setHidden([]),
    refund: (id: string) => setOrders(o => o.map(x => x.id === id ? { ...x, refunded: true } : x)),
    snapshot,
    dailyCount: (format: AdFormat) => ledger.current.filter(e => e.type === "impression" && campaigns.find(c => c.id === e.campaignId)?.format === format).length };
}
export type Advertising = ReturnType<typeof useAdvertising>;