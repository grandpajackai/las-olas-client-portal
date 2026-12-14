import React from "react";
import { View } from "react-native";
import { presentInquiry, sampleInquiries, SAMPLE_INQUIRY_NOTE } from "./inquiries";
import { BUDGETARY_ESTIMATE } from "./pricing";
import { C, Card, Label, T } from "./ui";

export function Inquiries() {
  return (
    <View testID="inquiries" style={{ marginBottom: 28 }}>
      <Label style={{ color: C.goldDark, marginBottom: 8 }}>Sample only</Label>
      <T serif accessibilityRole="header" style={{ fontSize: 36, lineHeight: 40 }}>
        Inquiries
      </T>
      <T muted style={{ marginTop: 8, maxWidth: 640 }}>
        {SAMPLE_INQUIRY_NOTE}
      </T>
      <View style={{ marginTop: 16, gap: 12 }}>
        {sampleInquiries.map((inquiry) => {
          const row = presentInquiry(inquiry);
          return (
            <Card key={row.id} testID={`inquiry-${row.id}`} style={{ gap: 8 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <View
                  style={{
                    backgroundColor: C.amberLight,
                    borderRadius: 4,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                  }}
                >
                  <T
                    style={{
                      color: C.amber,
                      fontFamily: "DMMedium",
                      fontSize: 12,
                      letterSpacing: 1.2,
                    }}
                  >
                    SAMPLE
                  </T>
                </View>
                <T muted style={{ flex: 1, fontSize: 12 }}>
                  {row.interest}
                </T>
              </View>
              <T serif style={{ fontSize: 28, lineHeight: 32 }}>
                {row.ownerName}
              </T>
              <T style={{ fontFamily: "DMMedium" }}>
                {row.vesselName} · {row.lengthLabel}
              </T>
              <Label style={{ marginTop: 4 }}>Budgetary estimate</Label>
              <T serif style={{ fontSize: 40, lineHeight: 44 }}>
                {row.estimate}
              </T>
              <T muted>{row.program}</T>
              <T style={{ fontFamily: "DMMedium" }}>{row.packageLabel}</T>
              {!!row.rateLabel && <T muted>{row.rateLabel}</T>}
              <T style={{ fontSize: 13, lineHeight: 20 }}>{BUDGETARY_ESTIMATE}</T>
            </Card>
          );
        })}
      </View>
    </View>
  );
}
