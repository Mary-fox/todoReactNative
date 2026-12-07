import { memo, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Modal } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Task } from "../types/task";
import { useCategoryStore } from "../storage/categoryStore";

const PRIORITY_LABELS = {
  low: { label: "Низкий", color: "#10B981" },
  medium: { label: "Средний", color: "#F59E0B" },
  high: { label: "Высокий", color: "#EF4444" },
};

type TaskItemProps = {
  task: Task;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onEdit: (id: string) => void;
};

function TaskItem({ task, onDelete, onToggle, onEdit }: TaskItemProps) {
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);

  const category = useCategoryStore((state) =>
    state.categories.find((item) => item.id === task.categoryId),
  );

  const priority = PRIORITY_LABELS[task.priority];

  const deadlineDate = task.deadline ? new Date(task.deadline) : null;

  const isOverdue =
    deadlineDate !== null &&
    !task.completed &&
    deadlineDate.getTime() < new Date().setHours(0, 0, 0, 0);

  const formattedDeadline = deadlineDate
    ? deadlineDate.toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
      })
    : null;

  const confirmDelete = () => {
    onDelete(task.id);
    setIsDeleteModalVisible(false);
  };

  return (
    <>
      <View style={styles.card}>
        <TouchableOpacity onPress={() => onToggle(task.id)}>
          <View style={[styles.checkbox, task.completed && styles.checked]}>
            {task.completed && <Text style={styles.check}>✓</Text>}
          </View>
        </TouchableOpacity>

        <View style={styles.content}>
          <TouchableOpacity onPress={() => onEdit(task.id)}>
            <Text
              style={[styles.title, task.completed && styles.titleDone]}
              numberOfLines={2}
            >
              {task.title}
            </Text>
          </TouchableOpacity>

          <View style={styles.details}>
            {category && (
              <View style={styles.category}>
                <View
                  style={[
                    styles.categoryDot,
                    { backgroundColor: category.color },
                  ]}
                />
                <Text style={[styles.detailText, { color: category.color }]}>
                  {category.name}
                </Text>
              </View>
            )}

            <View style={styles.category}>
              <View
                style={[
                  styles.categoryDot,
                  { backgroundColor: priority.color },
                ]}
              />
              <Text style={[styles.detailText, { color: priority.color }]}>
                {priority.label}
              </Text>
            </View>

            {formattedDeadline && (
              <View style={styles.category}>
                <Ionicons
                  name="calendar-outline"
                  size={13}
                  color={isOverdue ? "#EF4444" : "#6B7280"}
                />
                <Text
                  style={[
                    styles.detailText,
                    { color: isOverdue ? "#EF4444" : "#6B7280" },
                  ]}
                >
                  {isOverdue
                    ? `Просрочено · ${formattedDeadline}`
                    : formattedDeadline}
                </Text>
              </View>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={() => setIsDeleteModalVisible(true)}
          style={styles.deleteButton}
        >
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <Modal
        visible={isDeleteModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalIcon}>
              <Ionicons name="trash-outline" size={26} color="#EF4444" />
            </View>

            <Text style={styles.modalTitle}>Удалить задачу?</Text>

            <Text style={styles.modalDescription}>
              Задача «{task.title}» будет удалена без возможности
              восстановления.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                onPress={() => setIsDeleteModalVisible(false)}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelButtonText}>Отмена</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={confirmDelete}
                style={styles.confirmButton}
              >
                <Text style={styles.confirmButtonText}>Удалить</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

export default memo(TaskItem);

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    backgroundColor: "#ffffff",
    marginBottom: 10,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: "#111",
    borderRadius: 6,
    justifyContent: "center",
    alignItems: "center",
  },

  checked: {
    backgroundColor: "#111",
  },

  check: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },

  content: {
    flex: 1,
    marginLeft: 12,
  },

  title: {
    fontSize: 16,
    color: "#111",
    fontWeight: "500",
  },

  titleDone: {
    textDecorationLine: "line-through",
    color: "#9ca3af",
  },

  details: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 12,
    marginTop: 6,
  },

  category: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },

  categoryDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  detailText: {
    fontSize: 12,
    fontWeight: "500",
  },

  deleteButton: {
    width: 34,
    height: 34,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  modalContent: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 24,
    alignItems: "center",
  },

  modalIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: "#FEE2E2",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#111",
    marginBottom: 10,
  },

  modalDescription: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 21,
    marginBottom: 24,
  },

  modalButtons: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },

  cancelButton: {
    flex: 1,
    padding: 13,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
  },

  cancelButtonText: {
    color: "#374151",
    fontWeight: "600",
  },

  confirmButton: {
    flex: 1,
    padding: 13,
    borderRadius: 10,
    backgroundColor: "#EF4444",
    alignItems: "center",
  },

  confirmButtonText: {
    color: "#fff",
    fontWeight: "600",
  },
});
