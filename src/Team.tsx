import React from "react";
import { Image, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { C, Card, Icon, Label, T } from "./ui";
import { demoOwners, type DemoOwner } from "./team";

const portraits = {
  captain: require("../assets/jake-marcusky.webp"),
  specialist: require("../assets/nelson-pastor.webp"),
};

function OwnerCard({ owner }: { owner: DemoOwner }) {
  return (
    <Card style={{ flexGrow: 1, flexShrink: 1, flexBasis: 300, gap: 14, padding: 16, minWidth: 260 }}>
      <View style={{ height: 420, borderRadius: 8, overflow: "hidden", backgroundColor: C.deep }}>
        <Image
          source={portraits[owner.id]}
          accessibilityRole="image"
          accessibilityLabel={owner.alt}
          resizeMode="cover"
          style={
            {
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center 18%",
            } as React.ComponentProps<typeof Image>["style"]
          }
        />
        <LinearGradient
          colors={["#04262d00", "#04262df2"]}
          style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: 16, paddingTop: 48 }}
        >
          <T serif style={{ color: C.paper, fontSize: 30, lineHeight: 34 }}>
            {owner.name}
          </T>
          <Label style={{ color: C.gold, marginTop: 4 }}>
            {owner.partnership}, {owner.role}
          </Label>
        </LinearGradient>
      </View>
      <T style={{ fontSize: 15, lineHeight: 24 }}>{owner.bio}</T>
      {owner.certifications?.map((item) => (
        <View key={item.name} style={{ flexDirection: "row", gap: 10, alignItems: "flex-start" }}>
          <Icon name="check" size={16} color={C.goldDark} />
          <T style={{ flex: 1, fontSize: 14, lineHeight: 22 }}>
            <T style={{ fontFamily: "DMMedium" }}>{item.name}. </T>
            {item.detail}
          </T>
        </View>
      ))}
      {!!owner.closing && <T style={{ fontSize: 15, lineHeight: 24 }}>{owner.closing}</T>}
    </Card>
  );
}

export function Owners() {
  return (
    <View testID="owners" style={{ marginTop: 8 }}>
      <Label style={{ color: C.goldDark, marginBottom: 8 }}>The owners</Label>
      <T serif accessibilityRole="header" style={{ fontSize: 32, lineHeight: 36 }}>
        A captain and a Multi-System Marine Specialist.
      </T>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 16, marginTop: 16 }}>
        {demoOwners.map((owner) => (
          <OwnerCard key={owner.id} owner={owner} />
        ))}
      </View>
    </View>
  );
}
