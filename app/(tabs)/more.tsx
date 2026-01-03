import { ScrollView, Text, View, TouchableOpacity } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useRouter } from "expo-router";

interface MenuItem {
  id: string;
  title: string;
  icon: string;
  color: string;
  route?: string;
  comingSoon?: boolean;
}

export default function MoreScreen() {
  const colors = useColors();
  const router = useRouter();

  const menuItems: MenuItem[] = [
    {
      id: "projects",
      title: "프로젝트",
      icon: "folder.fill",
      color: colors.project,
      comingSoon: true,
    },
    {
      id: "goals",
      title: "목표",
      icon: "flag.fill",
      color: colors.goal,
      comingSoon: true,
    },
    {
      id: "calendar",
      title: "일정",
      icon: "calendar",
      color: colors.calendar,
      comingSoon: true,
    },
    {
      id: "settings",
      title: "설정",
      icon: "settings",
      color: colors.muted,
      comingSoon: true,
    },
  ];

  const handleMenuPress = (item: MenuItem) => {
    if (item.comingSoon) {
      // TODO: 각 기능 구현 후 라우팅 추가
      return;
    }
    if (item.route) {
      router.push(item.route as any);
    }
  };

  return (
    <ScreenContainer>
      <ScrollView className="flex-1">
        <View className="px-4 pt-4 pb-6">
          <Text className="text-2xl font-bold text-foreground mb-6">더보기</Text>

          {/* 메뉴 그리드 */}
          <View className="flex-row flex-wrap gap-3">
            {menuItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                onPress={() => handleMenuPress(item)}
                activeOpacity={0.7}
                className="bg-surface rounded-3xl p-6 items-center justify-center"
                style={{ width: "48%" }}
              >
                <View
                  className="w-16 h-16 rounded-2xl items-center justify-center mb-3"
                  style={{ backgroundColor: `${item.color}20` }}
                >
                  <IconSymbol name={item.icon as any} size={32} color={item.color} />
                </View>
                <Text className="text-foreground font-semibold text-base">{item.title}</Text>
                {item.comingSoon && (
                  <Text className="text-muted text-xs mt-1">준비 중</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* 앱 정보 */}
          <View className="mt-8 bg-surface rounded-2xl p-4">
            <Text className="text-foreground font-semibold mb-2">앱 정보</Text>
            <View className="flex-row justify-between py-2">
              <Text className="text-muted">버전</Text>
              <Text className="text-foreground">1.0.0</Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-muted">앱 이름</Text>
              <Text className="text-foreground">WeatherFlow</Text>
            </View>
          </View>

          {/* 개발 안내 */}
          <View className="mt-4 p-4 bg-primary/10 rounded-2xl border border-primary">
            <Text className="text-foreground font-semibold mb-2">🚀 개발 진행 중</Text>
            <Text className="text-muted text-sm leading-relaxed">
              프로젝트, 목표, 일정 기능은 현재 개발 중입니다. 곧 사용하실 수 있습니다!
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
