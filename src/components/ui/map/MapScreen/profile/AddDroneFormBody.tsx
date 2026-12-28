import { Ionicons } from "@expo/vector-icons";
import { useRef, useState } from "react";
import { Pressable, View } from "react-native";

import { Button } from "@/components/shared/ui/Button/Button";
import { ValidatedInput } from "@/components/shared/ui/FormField";
import { useFormValidation } from "@/hooks/useFormValidation";
import { droneSchema, getCategory } from "@/validators/drone.schema";
import { wholeNumber } from "@/validators/common.schema";
import { TextField } from "@/components/shared/ui/Text/TextField";
import { DroneSelect } from "@/components/ui/map/MapScreen/profile/DroneSelect";
import { SpecInput } from "@/components/ui/map/MapScreen/profile/SpecInput";
import { getApiErrorMessages } from "@/utils/apiErrorMessages";
import { addMyDrone } from "@app/api/services/pilots.service";
import type { DroneModel } from "@app/api/types/pilots";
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

  const setField = (field: keyof typeof EMPTY_CUSTOM) => (value: string) => {
    setErrors([]);
    setCustom((current) => ({ ...current, [field]: value }));
  };

  const manufacturers = [...new Set(models.map((m) => m.manufacturer))].sort();
  const modelOptions = models
    .filter((m) => m.manufacturer === manufacturer)
    .map((m) => ({ value: m.id, title: m.model_name }));
  const model = isCustom ? undefined : models.find((m) => m.id === modelId);

  const lock = useRef(false);
  const form = useFormValidation(
    droneSchema(models, isCustom, modified),
    isCustom
      ? { ...custom, serialNumber }
      : {
          manufacturer: manufacturer ?? "",
          modelId,
          serialNumber,
          mass: modified ? mass : undefined,
        },
  );
  const category =
    !isCustom && !modified
      ? getCategory(model?.mtom ?? 0)
      : getCategory(
          wholeNumber("Weight").safeParse(isCustom ? custom.mtom : mass).data ??
            0,
        );

  const submit = async () => {
    if (lock.current) return;
    const payload = form.validate();
    if (!payload) return;
    lock.current = true;
    setSubmitting(true);
    setErrors([]);
    try {
      await addMyDrone(payload);
      onDone();
    } catch (e) {
      setErrors(getApiErrorMessages(e));
    } finally {
      lock.current = false;
      setSubmitting(false);
    }
  };

  const toggleCustom = () => {
    form.reset();
    setErrors([]);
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
          field={form.field(field)}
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
    <View pointerEvents={submitting ? "none" : "auto"} style={styles.form}>
      <TextField style={styles.label}>Drone manufacturer</TextField>
      {isCustom ? (
        <ValidatedInput
          field={form.field("manufacturer")}
          style={styles.input}
          value={custom.manufacturer}
          onChangeText={setField("manufacturer")}
          placeholder="Manufacturer"
        />
      ) : (
        <DroneSelect
          field={form.field("manufacturer")}
          value={manufacturer}
          options={manufacturers.map((name) => ({ value: name, title: name }))}
          placeholder="Manufacturer"
          onChange={(value) => {
            setErrors([]);
            setManufacturer(value);
            if (value !== manufacturer) setModelId(null);
          }}
        />
      )}

      <TextField style={styles.label}>Drone model</TextField>
      {isCustom ? (
        <ValidatedInput
          field={form.field("model_name")}
          style={styles.input}
          value={custom.model_name}
          onChangeText={setField("model_name")}
          placeholder="Model"
        />
      ) : (
        <DroneSelect
          key={manufacturer}
          field={form.field("modelId")}
          value={modelId}
          options={modelOptions}
          placeholder="Model"
          disabled={!manufacturer}
          onChange={(id) => {
            setErrors([]);
            setModelId(id);
          }}
        />
      )}

      {(isCustom || modelId !== null) && (
        <>
          <TextField style={styles.label}>Serial number</TextField>
          <ValidatedInput
            field={form.field("serialNumber")}
            style={styles.input}
            value={serialNumber}
            onChangeText={(value) => {
              setErrors([]);
              setSerialNumber(value);
            }}
            placeholder="Serial number"
            autoCapitalize="characters"
            autoCorrect={false}
          />
        </>
      )}

      <View style={styles.specRow}>
        {modified ? (
          <View style={styles.spec}>
            <TextField style={styles.specLabel}>Weight</TextField>
            <SpecInput
              field={form.field("mass")}
              value={mass}
              onChangeText={(value) => {
                setErrors([]);
                setMass(value);
              }}
              placeholder="g"
            />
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
        () => {
          form.reset();
          setErrors([]);
          setModified((value) => !value);
        },
        isCustom,
      )}
      {renderCheckbox("Custom", isCustom, toggleCustom)}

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
        loading={submitting}
      />
    </View>
  );
};
