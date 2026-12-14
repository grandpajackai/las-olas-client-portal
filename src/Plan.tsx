import React, { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import type { PortalData, Vessel } from "./types";
import { Owners } from "./Team";
import {
  ADD_ON_MAX,
  addonLineCents,
  addOns,
  BASIC_PROGRAM_NAME,
  BUDGETARY_ESTIMATE,
  buildAddOnRequest,
  formatCents,
  includedServices,
  managementPackages,
  PACKAGE_REACH_OUT,
  packageInclusions,
  quoteLength,
  systemCheckCoverage,
  systemCheckNote,
  YOUR_PACKAGE,
  type ManagementQuote,
} from "./pricing";
import {
  Button,
  C,
  Card,
  Field,
  Icon,
  Label,
  T,
} from "./ui";

type Portal = {
  mutate: (
    path: string,
    body: Record<string, unknown>,
    method?: string,
  ) => Promise<{ queued: boolean }>;
};

export function Plan({
  data,
  vessel,
  wide,
  notify,
  api,
  navigate,
  selectVessel,
  onReachOut,
}: {
  data: PortalData;
  vessel: Vessel;
  wide: boolean;
  notify: (text: string) => void;
  api: Portal;
  navigate: (page: "Requests") => void;
  selectVessel: (id: string) => void;
  onReachOut: () => void;
}) {
  const [name, setName] = useState(vessel.name);
  const [length, setLength] = useState(numericLength(vessel.length));
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    setName(vessel.name);
    setLength(numericLength(vessel.length));
    setQuantities({});
    setError("");
  }, [vessel.id, vessel.length, vessel.name]);
  const quote = quoteLength(length, quantities);
  const extraCents = quote.status === "quoted" ? quote.addonCents : 0;
  const draft = buildAddOnRequest({
    portalVesselName: vessel.name,
    estimateName: name,
    lengthInput: length,
    quantities,
  });
  const filedLength =
    quote.status === "quoted" || quote.status === "custom"
      ? quote.feetLabel
      : "";
  const onFileDiffers =
    filedLength !== "" && filedLength !== numericLength(vessel.length);
  const setQuantity = (id: string, next: number) => {
    const quantity = Math.max(0, Math.min(ADD_ON_MAX, next));
    setQuantities((current) => ({ ...current, [id]: quantity }));
    setError("");
  };
  const requestAddOns = async () => {
    if (!draft || busy) return;
    setBusy(true);
    setError("");
    try {
      const result = await api.mutate("/api/requests", {
        vesselId: vessel.id,
        title: draft.title,
        description: draft.description,
        category: draft.category,
        priority: draft.priority,
      });
      notify(
        result.queued
          ? "Add-on request saved on this device. Pending synchronization. Nothing was sent."
          : "Add-on request filed in this preview. No payment or message was sent.",
      );
      if (!result.queued) navigate("Requests");
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "The demo request could not be filed.",
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <View testID="plan-screen">
      <Label style={{ color: C.goldDark, marginBottom: 8 }}>
        {BASIC_PROGRAM_NAME}
      </Label>
      <T
        serif
        accessibilityRole="header"
        style={{ fontSize: wide ? 52 : 42, lineHeight: wide ? 56 : 46 }}
      >
        Your package.
      </T>
      <T style={{ color: C.muted, fontSize: 14, marginTop: 10, maxWidth: 640 }}>
        Three packages under {BASIC_PROGRAM_NAME}. The length selects the one
        that fits this yacht.
      </T>

      <View style={{ marginTop: 26, gap: 8 }}>
        <Label>Choose a vessel, or price another one</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {data.vessels.map((item) => {
            const selected = item.id === vessel.id && name === item.name;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={`Estimate ${item.name}, ${item.length}`}
                onPress={() => {
                  selectVessel(item.id);
                  setName(item.name);
                  setLength(numericLength(item.length));
                }}
                style={{
                  minHeight: 48,
                  justifyContent: "center",
                  paddingHorizontal: 14,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: selected ? C.ink : C.line,
                  backgroundColor: selected ? C.ink : C.white,
                }}
              >
                <T
                  style={{
                    color: selected ? C.white : C.ink,
                    fontFamily: "DMMedium",
                    fontSize: 14,
                  }}
                >
                  {item.name} · {item.length}
                </T>
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Estimate another vessel"
            onPress={() => {
              setName("");
              setLength("");
            }}
            style={{
              minHeight: 48,
              justifyContent: "center",
              paddingHorizontal: 14,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: C.line,
              backgroundColor: C.white,
            }}
          >
            <T style={{ fontFamily: "DMMedium", fontSize: 14 }}>
              Another vessel
            </T>
          </Pressable>
        </View>
      </View>

      <Card style={{ marginTop: 22, gap: 14, maxWidth: wide ? 720 : undefined }}>
        <Field
          label="Vessel name"
          value={name}
          onChangeText={setName}
          placeholder="Serenity"
          testID="plan-name"
        />
        <Field
          label="Length in feet"
          value={length}
          onChangeText={setLength}
          placeholder="52"
          keyboardType="decimal-pad"
          autoCorrect={false}
          testID="plan-length"
        />
        {onFileDiffers && (
          <T muted style={{ fontSize: 12 }}>
            {vessel.name} is on file as {vessel.length}. This estimate uses{" "}
            {filedLength} ft.
          </T>
        )}
      </Card>

      <QuoteCard quote={quote} wide={wide} onReachOut={onReachOut} />
      <PackageCards quote={quote} />

      <View style={{ marginTop: 22 }}>
        <AddOnPicker
          quantities={quantities}
          setQuantity={setQuantity}
          quote={quote}
          extraCents={extraCents}
          draftReady={!!draft}
          busy={busy}
          error={error}
          onRequest={() => void requestAddOns()}
        />
      </View>

      <View style={{ marginTop: 28 }}>
        <Label style={{ color: C.goldDark, marginBottom: 8 }}>
          Included with the monthly program
        </Label>
        <T serif style={{ fontSize: 32, lineHeight: 36, marginBottom: 6 }}>
          Turnkey, and fully hands-free.
        </T>
        <T muted style={{ marginBottom: 14 }}>
          Every package includes the care below. Hours and washdowns are listed
          on the package itself.
        </T>
        <Card style={{ gap: 0, paddingVertical: 8 }}>
          {includedServices.map((item, index) => (
            <View
              key={item}
              style={{
                flexDirection: "row",
                gap: 12,
                alignItems: "flex-start",
                paddingVertical: 12,
                borderTopWidth: index ? 1 : 0,
                borderColor: C.line,
              }}
            >
              <T style={{ color: C.goldDark, width: 28, fontSize: 12 }}>
                {String(index + 1).padStart(2, "0")}
              </T>
              <T style={{ flex: 1, fontSize: 15 }}>{item}</T>
            </View>
          ))}
        </Card>
      </View>

      <Card style={{ marginTop: 18, gap: 12 }}>
        <Label>What a system check covers</Label>
        <T serif style={{ fontSize: 28, lineHeight: 32 }}>
          The same pass, on every visit.
        </T>
        {systemCheckCoverage.map((item) => (
          <View key={item} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
            <Icon name="check" size={16} color={C.goldDark} />
            <T style={{ flex: 1 }}>{item}</T>
          </View>
        ))}
        <T muted>{systemCheckNote}</T>
      </Card>
      <View style={{ marginTop: 28 }}>
        <Owners />
      </View>
    </View>
  );
}

function QuoteCard({
  quote,
  wide,
  onReachOut,
}: {
  quote: ManagementQuote;
  wide: boolean;
  onReachOut: () => void;
}) {
  return (
    <Card
      testID="plan-result"
      accessibilityLiveRegion="polite"
      style={{
        backgroundColor: C.deep,
        borderColor: C.deep,
        gap: 14,
        marginTop: 18,
      }}
    >
      <View
        style={{
          flexDirection: wide ? "row" : "column",
          gap: wide ? 28 : 18,
          alignItems: "stretch",
        }}
      >
        <View style={{ flex: 1, gap: 6 }}>
          <Label style={{ color: C.gold }}>Budgetary estimate</Label>
          <T
            serif
            style={{ color: C.paper, fontSize: wide ? 64 : 48, lineHeight: wide ? 68 : 52 }}
          >
            {quote.status === "quoted"
              ? formatCents(quote.baseCents)
              : quote.status === "custom"
                ? "Custom quote"
                : quote.status === "empty"
                  ? "Awaiting a length"
                  : "Check the length"}
          </T>
          {quote.status === "quoted" ? (
            <>
              <T style={{ color: "#e7f0ea", fontSize: 16 }}>per month</T>
              <T style={{ color: C.gold, fontSize: 14 }}>
                ${quote.bracket.ratePerFoot} per foot
              </T>
            </>
          ) : (
            <T accessibilityRole="alert" style={{ color: "#e7f0ea" }}>
              {quote.message}
            </T>
          )}
          {quote.status === "quoted" || quote.status === "custom" ? (
            <View
              style={{
                backgroundColor: C.paper,
                borderRadius: 6,
                padding: 14,
                marginTop: 8,
              }}
            >
              <T style={{ color: C.ink, fontFamily: "DMMedium", fontSize: 15, lineHeight: 22 }}>
                {BUDGETARY_ESTIMATE}
              </T>
            </View>
          ) : null}
        </View>
        {quote.status === "quoted" ? (
          <View style={{ flex: 1, gap: 8 }}>
            <Label style={{ color: C.gold }}>{YOUR_PACKAGE}</Label>
            <T serif style={{ color: C.paper, fontSize: 32, lineHeight: 36 }}>
              {quote.bracket.label}
            </T>
            <T style={{ color: "#e7f0ea" }}>{BASIC_PROGRAM_NAME}</T>
            {packageInclusions(quote.bracket.hoursPerMonth)
              .filter((item) => item !== PACKAGE_REACH_OUT)
              .map((item) => (
              <View key={item} style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
                <Icon name="check" size={16} color={C.gold} />
                <T style={{ color: "#e7f0ea", flex: 1 }}>{item}</T>
              </View>
            ))}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Questions? Reach out"
              testID="plan-reach-out"
              onPress={onReachOut}
              style={{
                marginTop: 8,
                minHeight: 48,
                borderRadius: 5,
                backgroundColor: C.paper,
                alignItems: "center",
                justifyContent: "center",
                paddingHorizontal: 16,
                alignSelf: "flex-start",
              }}
            >
              <T style={{ fontFamily: "DMMedium" }}>Questions? Reach out</T>
            </Pressable>
          </View>
        ) : null}
      </View>
    </Card>
  );
}

function PackageCards({ quote }: { quote: ManagementQuote }) {
  const selectedId = quote.status === "quoted" ? quote.bracket.id : "";
  return (
    <View testID="plan-packages" style={{ marginTop: 22, gap: 12 }}>
      <Label style={{ color: C.goldDark }}>The three packages</Label>
      <T serif style={{ fontSize: 32, lineHeight: 36 }}>
        One program. The package follows the length.
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
        {managementPackages.map((item) => {
          const selected = item.id === selectedId;
          return (
            <Card
              key={item.id}
              testID={`package-${item.id}`}
              accessibilityState={{ selected }}
              accessibilityLabel={
                selected
                  ? `${YOUR_PACKAGE}, ${item.label}, $${item.ratePerFoot} per foot`
                  : `${item.label}, $${item.ratePerFoot} per foot`
              }
              style={{
                flexGrow: 1,
                flexShrink: 1,
                flexBasis: 240,
                minWidth: 220,
                gap: 8,
                borderColor: selected ? C.ink : C.line,
                borderWidth: selected ? 2 : 1,
                backgroundColor: selected ? "#f4f1e8" : C.white,
              }}
            >
              <Label style={{ color: selected ? C.goldDark : C.muted }}>
                {selected ? YOUR_PACKAGE : "Package"}
              </Label>
              <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 6 }}>
                <T serif style={{ fontSize: 42, lineHeight: 46 }}>
                  ${item.ratePerFoot}
                </T>
                <T muted style={{ marginBottom: 6 }}>
                  per foot
                </T>
              </View>
              <T style={{ fontFamily: "DMMedium" }}>{item.label}</T>
              <T muted>{BASIC_PROGRAM_NAME}</T>
              {packageInclusions(item.hoursPerMonth).map((line) => (
                <View key={line} style={{ flexDirection: "row", gap: 8, alignItems: "flex-start" }}>
                  <Icon name="check" size={15} color={C.goldDark} />
                  <T style={{ flex: 1, fontSize: 14 }}>{line}</T>
                </View>
              ))}
            </Card>
          );
        })}
      </View>
    </View>
  );
}

function AddOnPicker({
  quantities,
  setQuantity,
  quote,
  extraCents,
  draftReady,
  busy,
  error,
  onRequest,
}: {
  quantities: Record<string, number>;
  setQuantity: (id: string, next: number) => void;
  quote: ManagementQuote;
  extraCents: number;
  draftReady: boolean;
  busy: boolean;
  error: string;
  onRequest: () => void;
}) {
  const baseCents = quote.status === "quoted" ? quote.baseCents : 0;
  const totalCents = baseCents + extraCents;
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <Label>Add-ons</Label>
        <DraftMark />
      </View>
      <T muted>Per foot, per visit. Tap plus or minus. Nothing here collects a payment.</T>
      {addOns.map((addOn) => {
        const quantity = quantities[addOn.id] ?? 0;
        return (
          <Card key={addOn.id} style={{ gap: 8, padding: 16 }} testID={`addon-${addOn.id}`}>
            <T style={{ fontFamily: "DMMedium", fontSize: 16 }}>{addOn.name}</T>
            <T muted style={{ fontSize: 13 }}>{addOn.detail}</T>
            <T style={{ fontSize: 14 }}>
              {formatCents(addOn.rateCentsPerFoot)} / ft
            </T>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginTop: 4 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Remove one ${addOn.name}`}
                accessibilityState={{ disabled: quantity === 0 }}
                disabled={quantity === 0}
                onPress={() => setQuantity(addOn.id, quantity - 1)}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 8,
                  borderWidth: 1,
                  borderColor: C.line,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: C.white,
                  opacity: quantity === 0 ? 0.35 : 1,
                }}
              >
                <Icon name="minus" size={20} />
              </Pressable>
              <T
                accessibilityLabel={`${quantity} ${addOn.name}`}
                style={{
                  minWidth: 36,
                  textAlign: "center",
                  fontSize: 22,
                  fontFamily: "DMMedium",
                }}
              >
                {quantity}
              </T>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Add one ${addOn.name}`}
                accessibilityState={{ disabled: quantity >= ADD_ON_MAX }}
                disabled={quantity >= ADD_ON_MAX}
                onPress={() => setQuantity(addOn.id, quantity + 1)}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 8,
                  backgroundColor: C.ink,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: quantity >= ADD_ON_MAX ? 0.35 : 1,
                }}
              >
                <Icon name="plus" size={20} color={C.white} />
              </Pressable>
              <T style={{ flex: 1, textAlign: "right", fontFamily: "DMMedium" }}>
                {quote.status === "quoted" && quantity
                  ? formatCents(addonLineCents(quote.hundredths, addOn.rateCentsPerFoot, quantity))
                  : quantity
                    ? "Listed"
                    : formatCents(0)}
              </T>
            </View>
          </Card>
        );
      })}
      <Card testID="plan-total" accessibilityLiveRegion="polite" style={{ gap: 10 }}>
        {quote.status === "quoted" ? (
          <>
            <Label>Combined total</Label>
            <T serif style={{ fontSize: 40, lineHeight: 44 }}>
              {formatCents(totalCents)}
            </T>
            <T style={{ fontSize: 13, lineHeight: 20 }}>{BUDGETARY_ESTIMATE}</T>
            <View style={{ borderTopWidth: 1, borderColor: C.line, paddingTop: 10, gap: 8 }}>
              <FeeLine label="Monthly program fee" amount={formatCents(baseCents)} />
              <FeeLine label="Add-ons, per visit" amount={formatCents(extraCents)} draft />
            </View>
          </>
        ) : quote.status === "custom" ? (
          <>
            <Label>Combined total</Label>
            <T serif style={{ fontSize: 36, lineHeight: 40 }}>
              Custom quote
            </T>
            <T style={{ fontSize: 13, lineHeight: 20 }}>{BUDGETARY_ESTIMATE}</T>
            <View style={{ borderTopWidth: 1, borderColor: C.line, paddingTop: 10, gap: 8 }}>
              <FeeLine label="Monthly program fee" amount="Custom quote" />
              <FeeLine label="Add-ons, per visit" amount="Not in the total" draft />
            </View>
          </>
        ) : (
          <T>{quote.message}</T>
        )}
        <T muted style={{ fontSize: 12 }}>
          This preview does not collect payment.
        </T>
        {!!error && (
          <T accessibilityRole="alert" style={{ color: C.red }}>
            {error}
          </T>
        )}
        <Button
          label="Request these add-ons"
          icon="send"
          disabled={!draftReady}
          loading={busy}
          onPress={onRequest}
          style={{ marginTop: 8 }}
        />
        {!draftReady && (
          <T muted style={{ fontSize: 12 }}>
            Enter a length and at least one add-on to file a demo request.
          </T>
        )}
      </Card>
    </View>
  );
}

function DraftMark({ light = false }: { light?: boolean }) {
  return (
    <T
      style={{
        fontSize: 11,
        lineHeight: 16,
        letterSpacing: 0.8,
        color: light ? C.gold : C.goldDark,
        fontFamily: "DMMedium",
      }}
    >
      Draft
    </T>
  );
}

function FeeLine({
  label,
  amount,
  draft = false,
}: {
  label: string;
  amount: string;
  draft?: boolean;
}) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 12,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
        <T>{label}</T>
        {draft ? <DraftMark /> : null}
      </View>
      <T style={{ fontFamily: "DMMedium" }}>{amount}</T>
    </View>
  );
}

function numericLength(length: string): string {
  const quote = quoteLength(length);
  if (quote.status === "quoted" || quote.status === "custom") return quote.feetLabel;
  const parsed = length.trim();
  return parsed;
}
