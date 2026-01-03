import { ScrollView, Text, View, TouchableOpacity, FlatList } from "react-native";
import { useState, useEffect, useRef } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

interface TimeEntry {
  id: string;
  description: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in seconds
  projectName?: string;
}

export default function TimerScreen() {
  const colors = useColors();
  const [isRunning, setIsRunning] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [entries, setEntries] = useState<TimeEntry[]>([
    {
      id: "1",
      description: "프로젝트 개발",
      startTime: new Date(Date.now() - 7200000),
      endTime: new Date(Date.now() - 3600000),
      duration: 3600,
      projectName: "WeatherFlow",
    },
    {
      id: "2",
      description: "회의",
      startTime: new Date(Date.now() - 5400000),
      endTime: new Date(Date.now() - 3600000),
      duration: 1800,
    },
  ]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<Date | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const startTimer = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsRunning(true);
    startTimeRef.current = new Date();
    
    intervalRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
  };

  const stopTimer = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    setIsRunning(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (startTimeRef.current && elapsedTime > 0) {
      const newEntry: TimeEntry = {
        id: Date.now().toString(),
        description: "작업 시간",
        startTime: startTimeRef.current,
        endTime: new Date(),
        duration: elapsedTime,
      };
      setEntries([newEntry, ...entries]);
      setElapsedTime(0);
      startTimeRef.current = null;
    }
  };

  const pauseTimer = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsRunning(false);
    
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  const resumeTimer = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsRunning(true);
    
    intervalRef.current = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}시간 ${minutes}분`;
    }
    return `${minutes}분`;
  };

  const getTotalTime = (): number => {
    return entries.reduce((total, entry) => total + entry.duration, 0);
  };

  const renderEntry = ({ item }: { item: TimeEntry }) => (
    <View className="bg-surface rounded-2xl p-4 mb-3">
      <View className="flex-row items-center justify-between mb-2">
        <Text className="text-foreground font-semibold text-base">{item.description}</Text>
        <Text className="text-timer font-bold text-lg">{formatDuration(item.duration)}</Text>
      </View>
      {item.projectName && (
        <View className="flex-row items-center mb-2">
          <IconSymbol name="folder.fill" size={16} color={colors.project} />
          <Text className="text-muted text-sm ml-1">{item.projectName}</Text>
        </View>
      )}
      <Text className="text-muted text-xs">
        {item.startTime.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}
        {item.endTime && ` - ${item.endTime.toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" })}`}
      </Text>
    </View>
  );

  return (
    <ScreenContainer>
      <ScrollView className="flex-1">
        {/* 타이머 카드 */}
        <View className="bg-timer p-8 rounded-3xl mx-4 mt-4 items-center">
          <Text className="text-white/80 text-lg mb-4">
            {isRunning ? "진행 중" : elapsedTime > 0 ? "일시정지" : "시작 대기"}
          </Text>
          
          <Text className="text-white text-6xl font-bold mb-8" style={{ fontVariant: ["tabular-nums"] }}>
            {formatTime(elapsedTime)}
          </Text>

          <View className="flex-row gap-4">
            {!isRunning && elapsedTime === 0 && (
              <TouchableOpacity
                onPress={startTimer}
                style={{ backgroundColor: "#ffffff" }}
                activeOpacity={0.8}
                className="w-20 h-20 rounded-full items-center justify-center"
              >
                <IconSymbol name="play.fill" size={32} color={colors.timer} />
              </TouchableOpacity>
            )}

            {isRunning && (
              <>
                <TouchableOpacity
                  onPress={pauseTimer}
                  style={{ backgroundColor: "#ffffff" }}
                  activeOpacity={0.8}
                  className="w-20 h-20 rounded-full items-center justify-center"
                >
                  <IconSymbol name="pause.fill" size={32} color={colors.timer} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={stopTimer}
                  style={{ backgroundColor: colors.error }}
                  activeOpacity={0.8}
                  className="w-20 h-20 rounded-full items-center justify-center"
                >
                  <IconSymbol name="stop.fill" size={32} color="#ffffff" />
                </TouchableOpacity>
              </>
            )}

            {!isRunning && elapsedTime > 0 && (
              <>
                <TouchableOpacity
                  onPress={resumeTimer}
                  style={{ backgroundColor: "#ffffff" }}
                  activeOpacity={0.8}
                  className="w-20 h-20 rounded-full items-center justify-center"
                >
                  <IconSymbol name="play.fill" size={32} color={colors.timer} />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={stopTimer}
                  style={{ backgroundColor: colors.error }}
                  activeOpacity={0.8}
                  className="w-20 h-20 rounded-full items-center justify-center"
                >
                  <IconSymbol name="stop.fill" size={32} color="#ffffff" />
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* 통계 카드 */}
        <View className="mx-4 mt-4 bg-surface rounded-2xl p-4">
          <View className="flex-row justify-around">
            <View className="items-center">
              <Text className="text-muted text-sm mb-1">오늘</Text>
              <Text className="text-foreground text-xl font-bold">
                {formatDuration(getTotalTime())}
              </Text>
            </View>
            <View className="w-px bg-border" />
            <View className="items-center">
              <Text className="text-muted text-sm mb-1">항목</Text>
              <Text className="text-foreground text-xl font-bold">{entries.length}</Text>
            </View>
          </View>
        </View>

        {/* 최근 기록 */}
        <View className="mt-6 px-4 pb-6">
          <Text className="text-foreground text-lg font-bold mb-3">최근 기록</Text>
          {entries.length > 0 ? (
            entries.map((entry) => (
              <View key={entry.id}>{renderEntry({ item: entry })}</View>
            ))
          ) : (
            <View className="items-center justify-center py-12">
              <Text className="text-6xl mb-4">⏱️</Text>
              <Text className="text-muted text-center">아직 기록이 없습니다</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
