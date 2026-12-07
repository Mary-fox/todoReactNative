import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { DatePickerModal, registerTranslation } from "react-native-paper-dates";

import { useTaskStore } from "../storage/taskStore";
import { useCategoryStore } from "../storage/categoryStore";
import {
  RootStackParamList,
  useAppNavigation,
} from "../navigation/useAppNavigation";
import type { TaskPriority } from "../types/task";
import { RouteProp, useRoute } from "@react-navigation/native";

registerTranslation("ru", {
  save: "Выбрать",
  selectSingle: "Выберите дату",
  selectMultiple: "Выберите даты",
  selectRange: "Выберите период",
  notAccordingToDateFormat: (inputFormat) =>
    `Введите дату в формате ${inputFormat}`,
  mustBeHigherThan: (date) => `Дата должна быть позже ${date}`,
  mustBeLowerThan: (date) => `Дата должна быть раньше ${date}`,
  mustBeBetween: (startDate, endDate) =>
    `Дата должна быть между ${startDate} и ${endDate}`,
  dateIsDisabled: "Эта дата недоступна",
  previous: "Предыдущий месяц",
  next: "Следующий месяц",
  typeInDate: "Введите дату",
  pickDateFromCalendar: "Выбрать дату в календаре",
  close: "Закрыть",
  hour: "Часы",
  minute: "Минуты",
});

const PRIORITIES: {
  value: TaskPriority;
  label: string;
  color: string;
}[] = [
  { value: "low", label: "Низкий", color: "#10B981" },
  { value: "medium", label: "Средний", color: "#F59E0B" },
  { value: "high", label: "Высокий", color: "#EF4444" },
];

function AddTaskScreen() {
  const navigation = useAppNavigation();
  const route = useRoute<RouteProp<RootStackParamList, "AddTask">>();
  const taskId = route.params?.taskId;

  const task = useTaskStore((state) =>
    taskId ? state.tasks.find((item) => item.id === taskId) : undefined,
  );

  const add = useTaskStore((state) => state.add);
  const update = useTaskStore((state) => state.update);

  const categories = useCategoryStore((state) => state.categories);
  const loadCategories = useCategoryStore((state) => state.load);

  const [text, setText] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(
    null,
  );
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    if (categories.length === 0) {
      loadCategories();
    }
  }, [categories.length, loadCategories]);

  useEffect(() => {
    if (task) {
      setText(task.title);
      setSelectedCategoryId(task.categoryId);
      setPriority(task.priority);
      setDeadline(task.deadline ? new Date(task.deadline) : null);
    }
  }, [task]);

  const onConfirmDate = ({ date }: { date: Date | undefined }) => {
    setShowDatePicker(false);
    setDeadline(date ?? null);
  };

  const onSave = async () => {
    if (!text.trim()) return;

    if (taskId) {
      await update(
        taskId,
        text.trim(),
        selectedCategoryId,
        priority,
        deadline ? deadline.getTime() : null,
      );
    } else {
      await add(
        text.trim(),
        selectedCategoryId,
        priority,
        deadline ? deadline.getTime() : null,
      );
    }

    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Название задачи</Text>

      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Новая задача"
        style={styles.input}
      />

      <Text style={styles.label}>Категория</Text>

      <View style={styles.categories}>
        <TouchableOpacity
          onPress={() => setSelectedCategoryId(null)}
          style={[
            styles.category,
            selectedCategoryId === null && styles.selectedCategory,
          ]}
        >
          <Text
            style={[
              styles.categoryText,
              selectedCategoryId === null && styles.selectedCategoryText,
            ]}
          >
            Без категории
          </Text>
        </TouchableOpacity>

        {categories.map((category) => {
          const isSelected = selectedCategoryId === category.id;

          return (
            <TouchableOpacity
              key={category.id}
              onPress={() => setSelectedCategoryId(category.id)}
              style={[
                styles.category,
                { borderColor: category.color },
                isSelected && {
                  backgroundColor: category.color,
                  borderColor: category.color,
                },
              ]}
            >
              <View
                style={[styles.colorDot, { backgroundColor: category.color }]}
              />

              <Text
                style={[
                  styles.categoryText,
                  isSelected && styles.selectedCategoryText,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Приоритет</Text>

      <View style={styles.priorities}>
        {PRIORITIES.map((item) => {
          const isSelected = priority === item.value;

          return (
            <TouchableOpacity
              key={item.value}
              onPress={() => setPriority(item.value)}
              style={[
                styles.priority,
                { borderColor: item.color },
                isSelected && { backgroundColor: item.color },
              ]}
            >
              <Text
                style={[
                  styles.priorityText,
                  isSelected && styles.selectedCategoryText,
                ]}
              >
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <Text style={styles.label}>Дедлайн</Text>

      <View style={styles.deadlineRow}>
        <TouchableOpacity
          onPress={() => setShowDatePicker(true)}
          style={styles.dateButton}
        >
          <Text style={styles.dateButtonText}>
            {deadline ? deadline.toLocaleDateString("ru-RU") : "Выбрать дату"}
          </Text>
        </TouchableOpacity>

        {deadline && (
          <TouchableOpacity onPress={() => setDeadline(null)}>
            <Text style={styles.clearDate}>Сбросить</Text>
          </TouchableOpacity>
        )}
      </View>

      <DatePickerModal
        locale="ru"
        mode="single"
        visible={showDatePicker}
        date={deadline ?? undefined}
        onDismiss={() => setShowDatePicker(false)}
        onConfirm={onConfirmDate}
        startWeekOnMonday
        label="Выберите дедлайн"
        saveLabel="Выбрать"
      />

      <TouchableOpacity
        onPress={onSave}
        disabled={!text.trim()}
        style={[styles.saveButton, !text.trim() && styles.disabledButton]}
      >
        <Text style={styles.saveButtonText}>
          {taskId ? "Сохранить изменения" : "Добавить задачу"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default AddTaskScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f6f7fb",
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 24,
  },
  categories: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 30,
  },
  category: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#d1d5db",
    backgroundColor: "#fff",
  },
  colorDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
  },
  categoryText: {
    fontSize: 14,
    color: "#374151",
  },
  selectedCategory: {
    backgroundColor: "#111",
    borderColor: "#111",
  },
  selectedCategoryText: {
    color: "#fff",
    fontWeight: "600",
  },
  priorities: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 24,
  },
  priority: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1,
    backgroundColor: "#fff",
  },
  priorityText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },
  deadlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 16,
  },
  dateButton: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    padding: 14,
  },
  dateButtonText: {
    fontSize: 14,
    color: "#374151",
  },
  clearDate: {
    color: "#ef4444",
    fontSize: 14,
  },
  saveButton: {
    backgroundColor: "#111",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 16,
  },
  disabledButton: {
    opacity: 0.4,
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
