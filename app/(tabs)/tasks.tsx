import { FlatList, Text, View, TouchableOpacity, TextInput, Modal, Pressable, ActivityIndicator } from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";
import { trpc } from "@/lib/trpc";

type Priority = "low" | "medium" | "high";

interface Task {
  id: number;
  title: string;
  completed: boolean;
  priority: Priority;
  dueDate?: Date | null;
  projectId?: number | null;
  userId: number;
  description?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

type FilterType = "all" | "today" | "upcoming" | "completed";

export default function TasksScreen() {
  const colors = useColors();
  const [filter, setFilter] = useState<FilterType>("all");
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>("medium");
  const [newTaskDueDate, setNewTaskDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // tRPC 쿼리 및 뮤테이션
  const { data: tasks = [], isLoading, refetch } = trpc.tasks.getAll.useQuery();
  const createTask = trpc.tasks.create.useMutation({
    onSuccess: () => refetch(),
  });
  const toggleComplete = trpc.tasks.toggleComplete.useMutation({
    onSuccess: () => refetch(),
  });
  const deleteTaskMutation = trpc.tasks.delete.useMutation({
    onSuccess: () => refetch(),
  });

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "today") return !task.completed; // 오늘 필터: 미완료 항목
    if (filter === "upcoming") return !task.completed; // 예정 필터: 미완료 항목
    if (filter === "completed") return task.completed;
    return true;
  });

  const toggleTask = async (id: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await toggleComplete.mutateAsync({ id });
  };

  const addTask = async () => {
    if (newTaskTitle.trim()) {
      await createTask.mutateAsync({
        title: newTaskTitle,
        description: newTaskDescription.trim() || undefined,
        priority: newTaskPriority,
        dueDate: newTaskDueDate ? newTaskDueDate.toISOString() : undefined,
      });
      setNewTaskTitle("");
      setNewTaskDescription("");
      setNewTaskPriority("medium");
      setNewTaskDueDate(null);
      setShowAddModal(false);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  };

  const deleteTask = async (id: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    await deleteTaskMutation.mutateAsync({ id });
  };

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case "high":
        return colors.error;
      case "medium":
        return colors.warning;
      case "low":
        return colors.success;
    }
  };

  const getPriorityLabel = (priority: Priority) => {
    switch (priority) {
      case "high":
        return "높음";
      case "medium":
        return "중간";
      case "low":
        return "낮음";
    }
  };

  const renderTask = ({ item }: { item: Task }) => (
    <View
      className="bg-surface rounded-2xl p-4 mb-3"
      style={{ borderLeftWidth: 4, borderLeftColor: getPriorityColor(item.priority) }}
    >
      <View className="flex-row items-center">
        <TouchableOpacity
          onPress={() => toggleTask(item.id)}
          activeOpacity={0.7}
          className="mr-3"
        >
          <View
            className="w-6 h-6 rounded-full border-2 items-center justify-center"
            style={{
              borderColor: item.completed ? colors.success : colors.border,
              backgroundColor: item.completed ? colors.success : "transparent",
            }}
          >
            {item.completed && <IconSymbol name="checkmark.circle.fill" size={20} color="#ffffff" />}
          </View>
        </TouchableOpacity>

          <View className="flex-1">
          <Text
            className={`text-base font-semibold ${
              item.completed ? "text-muted line-through" : "text-foreground"
            }`}
          >
            {item.title}
          </Text>
          {item.description && (
            <Text className="text-sm text-muted mt-1" numberOfLines={2}>
              {item.description}
            </Text>
          )}
          <View className="flex-row items-center mt-2 gap-2">
            {item.dueDate && (
              <View className="flex-row items-center">
                <IconSymbol name="calendar" size={14} color={colors.muted} />
                <Text className="text-xs text-muted ml-1">
                  {new Date(item.dueDate).toLocaleDateString("ko-KR", {
                    month: "short",
                    day: "numeric",
                  })}
                </Text>
              </View>
            )}
            <Text
              className="text-xs px-2 py-1 rounded-full"
              style={{
                backgroundColor: `${getPriorityColor(item.priority)}20`,
                color: getPriorityColor(item.priority),
              }}
            >
              {getPriorityLabel(item.priority)}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => deleteTask(item.id)}
          activeOpacity={0.6}
          className="ml-2"
        >
          <IconSymbol name="trash" size={20} color={colors.error} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScreenContainer>
      {/* 헤더 */}
      <View className="px-4 pt-4 pb-2">
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-2xl font-bold text-foreground">할 일</Text>
          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            style={{ backgroundColor: colors.task }}
            activeOpacity={0.8}
            className="w-10 h-10 rounded-full items-center justify-center"
          >
            <IconSymbol name="plus" size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* 필터 탭 */}
        <View className="flex-row gap-2">
          {[
            { key: "all", label: "전체" },
            { key: "today", label: "오늘" },
            { key: "upcoming", label: "예정" },
            { key: "completed", label: "완료" },
          ].map((tab) => (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setFilter(tab.key as FilterType)}
              style={{
                backgroundColor: filter === tab.key ? colors.task : colors.surface,
              }}
              activeOpacity={0.7}
              className="px-4 py-2 rounded-full"
            >
              <Text
                className="font-semibold"
                style={{ color: filter === tab.key ? "#ffffff" : colors.foreground }}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* 할 일 목록 */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.task} />
        </View>
      ) : (
        <FlatList
          data={filteredTasks}
          renderItem={renderTask}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 16, paddingTop: 8 }}
          ListEmptyComponent={
            <View className="items-center justify-center py-12">
              <Text className="text-6xl mb-4">📝</Text>
              <Text className="text-muted text-center">
                {filter === "completed" ? "완료된 할 일이 없습니다" : "할 일이 없습니다"}
              </Text>
            </View>
          }
        />
      )}

      {/* 할 일 추가 모달 */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddModal(false)}
      >
        <Pressable
          className="flex-1 justify-end"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onPress={() => setShowAddModal(false)}
        >
          <Pressable
            className="bg-background rounded-t-3xl p-6"
            onPress={(e) => e.stopPropagation()}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-xl font-bold text-foreground">새 할 일</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <Text className="text-muted text-lg">✕</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              className="bg-surface rounded-2xl p-4 mb-3 text-foreground"
              placeholder="할 일 제목"
              placeholderTextColor={colors.muted}
              value={newTaskTitle}
              onChangeText={setNewTaskTitle}
              autoFocus
              returnKeyType="next"
            />

            <TextInput
              className="bg-surface rounded-2xl p-4 mb-4 text-foreground"
              placeholder="세부 내용 (선택사항)"
              placeholderTextColor={colors.muted}
              value={newTaskDescription}
              onChangeText={setNewTaskDescription}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
              returnKeyType="done"
            />

            <Text className="text-foreground font-semibold mb-2">마감 기간</Text>
            <TouchableOpacity
              onPress={() => setShowDatePicker(!showDatePicker)}
              className="bg-surface rounded-2xl p-4 mb-4 flex-row items-center justify-between"
              activeOpacity={0.7}
            >
              <Text className="text-foreground">
                {newTaskDueDate
                  ? newTaskDueDate.toLocaleDateString("ko-KR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })
                  : "마감일 선택"}
              </Text>
              <IconSymbol name="calendar" size={20} color={colors.muted} />
            </TouchableOpacity>

            {showDatePicker && (
              <View className="mb-4">
                <View className="flex-row gap-2 mb-2">
                  {[
                    { label: "오늘", days: 0 },
                    { label: "내일", days: 1 },
                    { label: "1주후", days: 7 },
                  ].map((preset) => (
                    <TouchableOpacity
                      key={preset.label}
                      onPress={() => {
                        const date = new Date();
                        date.setDate(date.getDate() + preset.days);
                        setNewTaskDueDate(date);
                        setShowDatePicker(false);
                      }}
                      className="flex-1 bg-surface rounded-xl py-2 items-center"
                      activeOpacity={0.7}
                    >
                      <Text className="text-foreground font-semibold">{preset.label}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {newTaskDueDate && (
                  <TouchableOpacity
                    onPress={() => {
                      setNewTaskDueDate(null);
                      setShowDatePicker(false);
                    }}
                    className="bg-error/10 rounded-xl py-2 items-center"
                    activeOpacity={0.7}
                  >
                    <Text className="text-error font-semibold">마감일 제거</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            <Text className="text-foreground font-semibold mb-2">우선순위</Text>
            <View className="flex-row gap-2 mb-6">
              {(["low", "medium", "high"] as Priority[]).map((priority) => (
                <TouchableOpacity
                  key={priority}
                  onPress={() => setNewTaskPriority(priority)}
                  style={{
                    backgroundColor:
                      newTaskPriority === priority
                        ? getPriorityColor(priority)
                        : colors.surface,
                  }}
                  activeOpacity={0.7}
                  className="flex-1 py-3 rounded-xl items-center"
                >
                  <Text
                    className="font-semibold"
                    style={{
                      color:
                        newTaskPriority === priority ? "#ffffff" : colors.foreground,
                    }}
                  >
                    {getPriorityLabel(priority)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={addTask}
              style={{ backgroundColor: colors.task }}
              activeOpacity={0.8}
              className="py-4 rounded-2xl items-center"
            >
              <Text className="text-white font-bold text-lg">추가하기</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}
