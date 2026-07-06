import MapView, { Marker } from "react-native-maps";
import { View } from "react-native";

export default function LocationPicker() {
  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: 19.9975,
          longitude: 73.7898,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        <Marker coordinate={{ latitude: 19.9975, longitude: 73.7898 }} />
      </MapView>
    </View>
  );
}