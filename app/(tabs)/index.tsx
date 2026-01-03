import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useRouter } from "expo-router";

export default function HomeScreen() {
  const colors = useColors();
  const router = useRouter();

  // 임시 데이터
  const currentWeather = {
    temperature: 18,
    condition: "맑음",
    location: "서울특별시",
  };

  const todayTasks = [
    { id: "1", title: "프로젝트 기획서 작성", completed: false },
    { id: "2", title: "팀 미팅 준비", completed: false },
    { id: "3", title: "이메일 확인", completed: true },
  ];

  const activeTimer = null; // 진행 중인 타이머 (없음)

  const getWeatherIcon = (condition: string) => {
    if (condition.includes("맑음")) return "☀️";
    if (condition.includes("구름")) return "⛅";
    if (condition.includes("흐림")) return "☁️";
    if (condition.includes("비")) return "🌧️";
    if (condition.includes("눈")) return "❄️";
    return "🌤️";
  };

  const completedCount = todayTasks.filter((task) => task.completed).length;
  const totalCount = todayTasks.length;
  const completionRate = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;

  return (
    <ScreenContainer>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
        {/* 헤더 */}
        <View className="px-4 pt-4 pb-2">
          <Text className="text-3xl font-bold text-foreground">안녕하세요 👋</Text>
          <Text className="text-muted text-base mt-1">
            {new Date().toLocaleDateString("ko-KR", {
              year: "numeric",
              month: "long",
              day: "numeric",
              weekday: "long",
            })}
          </Text>
        </View>

        {/* 날씨 카드 */}
        <TouchableOpacity
          onPress={() => router.push("/weather")}
          activeOpacity={0.7}
          className="mx-4 mt-4"
        >
          <View className="bg-weather rounded-3xl p-6">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-white/80 text-sm mb-1">{currentWeather.location}</Text>
                <Text className="text-white text-4xl font-bold mb-1">
                  {currentWeather.temperature}°
                </Text>
                <Text className="text-white text-lg">{currentWeather.condition}</Text>
              </View>
              <Text style={{ fontSize: 64 }}>{getWeatherIcon(currentWeather.condition)}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* 오늘의 할 일 카드 */}
        <View className="mx-4 mt-4">
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-foreground text-lg font-bold">오늘의 할 일</Text>
            <TouchableOpacity onPress={() => router.push("/tasks")} activeOpacity={0.7}>
              <Text className="text-task font-semibold">전체 보기</Text>
            </TouchableOpacity>
          </View>

          <View className="bg-surface rounded-3xl p-4">
            {/* 진행률 */}
            <View className="mb-4">
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-muted text-sm">진행률</Text>
                <Text className="text-foreground font-semibold">
                  {completedCount}/{totalCount}
                </Text>
              </View>
              <View className="h-2 bg-border rounded-full overflow-hidden">
                <View
                  className="h-full bg-task rounded-full"
                  style={{ width: `${completionRate}%` }}
                />
              </View>
            </View>

            {/* 할 일 목록 */}
            {todayTasks.slice(0, 3).map((task, index) => (
              <View
                key={task.id}
                className="flex-row items-center py-3"
                style={{
                  borderTopWidth: index > 0 ? 1 : 0,
                  borderTopColor: colors.border,
                }}
              >
                <View
                  className="w-5 h-5 rounded-full border-2 mr-3"
                  style={{
                    borderColor: task.completed ? colors.success : colors.border,
                    backgroundColor: task.completed ? colors.success : "transparent",
                  }}
                >
                  {task.completed && (
                    <View className="flex-1 items-center justify-center">
                      <Text className="text-white text-xs">✓</Text>
                    </View>
                  )}
                </View>
                <Text
                  className={`flex-1 ${
                    task.completed ? "text-muted line-through" : "text-foreground"
                  }`}
                >
                  {task.title}
                </Text>
              </View>
            ))}

            {todayTasks.length === 0 && (
              <View className="items-center py-6">
                <Text className="text-muted">오늘 할 일이 없습니다</Text>
              </View>
            )}
          </View>
        </View>

        {/* 시간 추적 카드 */}
        <TouchableOpacity
          onPress={() => router.push("/timer")}
          activeOpacity={0.7}
          className="mx-4 mt-4"
        >
          <View className="bg-surface rounded-3xl p-6">
            <View className="flex-row items-center justify-between">
              <View>
                <Text className="text-muted text-sm mb-1">시간 추적</Text>
                <Text className="text-foreground text-xl font-bold">
                  {activeTimer ? "진행 중" : "시작 대기"}
                </Text>
              </View>
              <View
                className="w-16 h-16 rounded-2xl items-center justify-center"
                style={{ backgroundColor: `${colors.timer}20` }}
              >
                <IconSymbol name="timer.fill" size={32} color={colors.timer} />
              </View>
            </View>
          </View>
        </TouchableOpacity>

        {/* 빠른 액션 */}
        <View className="mx-4 mt-6">
          <Text className="text-foreground text-lg font-bold mb-3">빠른 액션</Text>
          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => router.push("/tasks")}
              activeOpacity={0.7}
              className="flex-1 bg-task rounded-2xl p-4 items-center"
            >
              <IconSymbol name="plus" size={24} color="#ffffff" />
              <Text className="text-white font-semibold mt-2">할 일 추가</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => router.push("/timer")}
              activeOpacity={0.7}
              className="flex-1 bg-timer rounded-2xl p-4 items-center"
            >
              <IconSymbol name="play.fill" size={24} color="#ffffff" />
              <Text className="text-white font-semibold mt-2">타이머 시작</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
