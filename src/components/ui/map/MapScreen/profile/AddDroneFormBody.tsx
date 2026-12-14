import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { Button } from "@/components/shared/ui/Button/Button";
import { InputField } from "@/components/shared/ui/Input/InputField";
import { TextField } from "@/components/shared/ui/Text/TextField";
import { DroneSelect } from "@/components/ui/map/MapScreen/profile/DroneSelect";
import { SpecInput } from "@/components/ui/map/MapScreen/profile/SpecInput";
import { getApiErrorMessages } from "@/utils/apiErrorMessages";
import { addMyDrone } from "@app/api/services/pilots.service";
import type { DroneCategory, DroneModel } from "@app/api/types/pilots";
import { droneStyles as styles } from "@components/ui/map/MapScreen/styles/DroneSheet.styles";
import { profileStyles } from "@components/ui/map/MapScreen/styles/ProfileSheet.styles";

const EMPTY_CUSTOM = {
  manufacturer: "",
  model_name: "",
  mtom: "",
  max_height: "",
  max_range: "",
  speed: "",
};

// Class mark by take-off mass in grams. C4 and heavier is set by an admin.
const CATEGORY_LIMITS: { below: number; category: DroneCategory }[] = [
  { below: 250, category: "c0" },
  { below: 900, category: "c1" },
  { below: 4000, category: "c2" },
  { below: 25000, category: "c3" },
];

const getCategory = (grams: number) =>
  grams > 0
    ? CATEGORY_LIMITS.find(({ below }) => grams < below)?.category
    : undefined;

const isPositiveInt = (value: string) =>
  /^\d+$/.test(value) && Number(value) > 0;

type Props = { models: DroneModel[]; onDone: () => void };

export const AddDroneFormBody = ({ models, onDone }: Props) => {
  const [manufacturer, setManufacturer] = useState<string | null>(null);
  const [modelId, setModelId] = useState<number | null>(null);
  const [custom, setCustom] = useState(EMPTY_CUSTOM);
  const [isCustom, setIsCustom] = useState(false);
  const [serialNumber, setSerialNumber] = useState("");
  const [modified, setModified] = useState(false);
  const [mass, setMass] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const setField = (field: keyof typeof EMPTY_CUSTOM) => (value: string) =>
    setCustom((current) => ({ ...current, [field]: value }));

  const manufacturers = [...new Set(models.map((m) => m.manufacturer))].sort();
  const modelOptions = models
    .filter((m) => m.manufacturer === manufacturer)
    .map((m) => ({ value: m.id, title: m.model_name }));
  const model = isCustom ? undefined : models.find((m) => m.id === modelId);

  const massGrams = Number(mass);

  const customModel = {
    manufacturer: custom.manufacturer.trim(),
    model_name: custom.model_name.trim(),
    speed: Number(custom.speed),
    mtom: Number(custom.mtom),
    max_height: Number(custom.max_height),
    max_range: Number(custom.max_range),
  };
  const weight = isCustom
    ? customModel.mtom
    : modified
      ? massGrams
      : (model?.mtom ?? 0);
  const category = getCategory(weight);
  const isCustomValid =
    customModel.manufacturer !== "" &&
    customModel.model_name !== "" &&
    [custom.speed, custom.mtom, custom.max_height, custom.max_range].every(
      isPositiveInt,
    );

  const canSubmit =
    (isCustom ? isCustomValid : modelId !== null) &&
    category !== undefined &&
    serialNumber.trim() !== "" &&
    (!modified || isPositiveInt(mass));

  const submit = async () => {
    if (!canSubmit || category === undefined) return;

    setSubmitting(true);
    setErrors([]);
    try {
      await addMyDrone({
        ...(isCustom
          ? { custom_model: customModel }
          : { model_id: modelId as number }),
        serial_number: serialNumber.trim(),
        category,
        is_drone_modified: modified,
        ...(modified ? { mtom_override: massGrams } : {}),
      });
      onDone();
    } catch (e) {
      setErrors(getApiErrorMessages(e));
    } finally {
      setSubmitting(false);
    }
  };

  const toggleCustom = () => {
    setIsCustom((value) => !value);
    setModified(false);
  };

  const renderCheckbox = (
    label: string,
    checked: boolean,
    onPress: () => void,
    disabled = false,
  ) => (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.checkboxRow, disabled && styles.checkboxDisabled]}
    >
      <View style={styles.checkbox}>
        {checked && <Ionicons color="#111111" name="checkmark" size={14} />}
      </View>
      <TextField style={styles.selectText}>{label}</TextField>
    </Pressable>
  );
  const renderSpec = (
    label: string,
    value?: string,
    field?: keyof typeof EMPTY_CUSTOM,
    placeholder?: string,
  ) => (
    <View style={styles.spec}>
      <TextField style={styles.specLabel}>{label}</TextField>
      {isCustom && field ? (
        <SpecInput
          value={custom[field]}
          onChangeText={setField(field)}
          placeholder={placeholder}
        />
      ) : (
        <View style={styles.specBox}>
          <TextField style={styles.specValue}>{value ?? "—"}</TextField>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.form}>
      <TextField style={styles.label}>Drone manufacturer</TextField>
      {isCustom ? (
        <InputField
          style={styles.input}
          value={custom.manufacturer}
          onChangeText={setField("manufacturer")}
          placeholder="Manufacturer"
          maxLength={255}
        />
      ) : (
        <DroneSelect
          value={manufacturer}
          options={manufacturers.map((name) => ({ value: name, title: name }))}
          placeholder="Manufacturer"
          onChange={(value) => {
            setManufacturer(value);
            if (value !== manufacturer) setModelId(null);
          }}
        />
      )}

      <TextField style={styles.label}>Drone model</TextField>
      {isCustom ? (
        <InputField
          style={styles.input}
          value={custom.model_name}
          onChangeText={setField("model_name")}
          placeholder="Model"
          maxLength={255}
        />
      ) : (
        <DroneSelect
          value={modelId}
          options={modelOptions}
          placeholder="Model"
          disabled={!manufacturer}
          onChange={setModelId}
        />
      )}

      {(isCustom || modelId !== null) && (
        <>
          <TextField style={styles.label}>Serial number</TextField>
          <InputField
            style={styles.input}
            value={serialNumber}
            onChangeText={setSerialNumber}
            placeholder="Serial number"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={255}
          />
        </>
      )}

      <View style={styles.specRow}>
        {modified ? (
          <View style={styles.spec}>
            <TextField style={styles.specLabel}>Weight</TextField>
            <SpecInput value={mass} onChangeText={setMass} placeholder="g" />
          </View>
        ) : (
          renderSpec("Weight", model && `${model.mtom} g`, "mtom", "g")
        )}
        {renderSpec(
          "Height",
          model && `${model.max_height} m`,
          "max_height",
          "m",
        )}
        {renderSpec("Category", category?.toUpperCase())}
      </View>

      <View style={styles.specRow}>
        {renderSpec("Range", model && `${model.max_range} m`, "max_range", "m")}

        {renderSpec("Duration")}

        {isCustom ? (
          renderSpec("Speed", undefined, "speed", "m/s")
        ) : (
          <View style={styles.spec} />
        )}
      </View>

      {renderCheckbox(
        "Modified",
        modified,
        () => setModified((value) => !value),
        isCustom,
      )}
      {renderCheckbox("Custom", isCustom, toggleCustom)}

      {weight > 0 && !category && (
        <TextField style={profileStyles.errorText}>
          Drones of 25 kg and more are categorised by an admin.
        </TextField>
      )}

      {errors.map((msg, i) => (
        <TextField key={i} style={profileStyles.errorText}>
          {msg}
        </TextField>
      ))}

      <Button
        text="Done"
        size="small"
        style={styles.done}
        onPress={submit}
        disabled={!canSubmit}
        loading={submitting}
      />
    </View>
  );
};
