import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator, Modal, TextInput, Pressable, FlatList } from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import * as Location from "expo-location";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

interface WeatherData {
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  location: string;
}

interface HourlyForecast {
  time: string;
  temperature: number;
  condition: string;
}

interface DailyForecast {
  day: string;
  high: number;
  low: number;
  condition: string;
}

export default function WeatherScreen() {
  const colors = useColors();
  const [loading, setLoading] = useState(true);
  const [currentWeather, setCurrentWeather] = useState<WeatherData | null>(null);
  const [hourlyForecast, setHourlyForecast] = useState<HourlyForecast[]>([]);
  const [dailyForecast, setDailyForecast] = useState<DailyForecast[]>([]);
  const [locationPermission, setLocationPermission] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);

  // 한국 주요 도시 목록
  const koreanCities = [
    "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시",
    "대전광역시", "울산광역시", "세종특별자치시", "경기도 수원시", "경기도 성남시",
    "경기도 고양시", "경기도 용인시", "강원특별자치도 춘천시", "강원특별자치도 강릉시",
    "충청북도 청주시", "충청북도 충주시", "충청남도 천안시", "충청남도 공주시",
    "전북특별자치도 전주시", "전북특별자치도 군산시", "전라남도 목포시", "전라남도 여수시",
    "경상북도 포항시", "경상북도 경주시", "경상남도 창원시", "경상남도 김해시",
    "제주특별자치도 제주시", "제주특별자치도 서귀포시",
  ];

  const filteredCities = searchQuery
    ? koreanCities.filter((city) => city.includes(searchQuery))
    : koreanCities;

  // 지역별 날씨 데이터 생성 함수
  const generateWeatherDataForCity = (cityName: string) => {
    // 도시별 고유 시드값 생성 (일관된 데이터를 위해)
    const seed = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    // 시드 기반 랜덤 함수
    const seededRandom = (min: number, max: number, offset: number = 0) => {
      const value = ((seed + offset) * 9301 + 49297) % 233280;
      return min + (value / 233280) * (max - min);
    };

    // 기본 온도 (지역별 차이)
    const baseTemp = Math.round(seededRandom(10, 25, 1));
    const humidity = Math.round(seededRandom(40, 80, 2));
    const windSpeed = Math.round(seededRandom(1, 8, 3) * 10) / 10;
    
    // 날씨 상태 결정
    const conditions = ["맑음", "구름조금", "흐림", "비"];
    const conditionIndex = Math.floor(seededRandom(0, conditions.length, 4));
    const condition = conditions[conditionIndex];

    return {
      temperature: baseTemp,
      feelsLike: baseTemp - Math.round(seededRandom(1, 3, 5)),
      humidity,
      windSpeed,
      condition,
      location: cityName,
    };
  };

  // 지역별 시간별 예보 생성
  const generateHourlyForecast = (cityName: string, baseTemp: number) => {
    const seed = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const conditions = ["맑음", "구름조금", "흐림"];
    
    return [
      { time: "지금", temperature: baseTemp, condition: conditions[seed % 3] },
      { time: "14시", temperature: baseTemp + 2, condition: conditions[(seed + 1) % 3] },
      { time: "15시", temperature: baseTemp + 3, condition: conditions[(seed + 2) % 3] },
      { time: "16시", temperature: baseTemp + 2, condition: conditions[(seed + 1) % 3] },
      { time: "17시", temperature: baseTemp + 1, condition: conditions[seed % 3] },
      { time: "18시", temperature: baseTemp - 1, condition: conditions[(seed + 2) % 3] },
    ];
  };

  // 지역별 주간 예보 생성
  const generateDailyForecast = (cityName: string, baseTemp: number) => {
    const seed = cityName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const conditions = ["맑음", "구름조금", "흐림", "비", "구름많음"];
    
    return [
      { day: "오늘", high: baseTemp + 4, low: baseTemp - 3, condition: conditions[seed % 5] },
      { day: "내일", high: baseTemp + 5, low: baseTemp - 2, condition: conditions[(seed + 1) % 5] },
      { day: "수요일", high: baseTemp + 3, low: baseTemp - 4, condition: conditions[(seed + 2) % 5] },
      { day: "목요일", high: baseTemp + 1, low: baseTemp - 5, condition: conditions[(seed + 3) % 5] },
      { day: "금요일", high: baseTemp + 2, low: baseTemp - 4, condition: conditions[(seed + 4) % 5] },
      { day: "토요일", high: baseTemp + 4, low: baseTemp - 3, condition: conditions[seed % 5] },
      { day: "일요일", high: baseTemp + 6, low: baseTemp - 2, condition: conditions[(seed + 1) % 5] },
    ];
  };

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        setLocationPermission(true);
        await fetchWeatherData();
      } else {
        setLocationPermission(false);
        setLoading(false);
      }
    } catch (error) {
      console.error("위치 권한 요청 오류:", error);
      setLoading(false);
    }
  };

  const fetchWeatherData = async (locationName?: string) => {
    try {
      setLoading(true);
      
      const cityName = locationName || selectedLocation || "서울특별시";
      
      if (!locationName && !selectedLocation) {
        // 현재 위치 가져오기
        try {
          const location = await Location.getCurrentPositionAsync({});
          const { latitude, longitude } = location.coords;
          // TODO: 좌표를 기반으로 가장 가까운 도시 찾기
        } catch (error) {
          console.log("위치 가져오기 실패, 기본 위치 사용");
        }
      }

      // 지역별 날씨 데이터 생성
      const weatherData = generateWeatherDataForCity(cityName);
      setCurrentWeather(weatherData);

      // 지역별 시간별 예보 생성
      const hourly = generateHourlyForecast(cityName, weatherData.temperature);
      setHourlyForecast(hourly);

      // 지역별 주간 예보 생성
      const daily = generateDailyForecast(cityName, weatherData.temperature);
      setDailyForecast(daily);

      setLoading(false);
    } catch (error) {
      console.error("날씨 데이터 가져오기 오류:", error);
      setLoading(false);
    }
  };

  const getWeatherIcon = (condition: string) => {
    // 날씨 상태에 따른 아이콘 반환
    if (condition.includes("맑음")) return "☀️";
    if (condition.includes("구름")) return "⛅";
    if (condition.includes("흐림")) return "☁️";
    if (condition.includes("비")) return "🌧️";
    if (condition.includes("눈")) return "❄️";
    return "🌤️";
  };

  const handleLocationSelect = (city: string) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedLocation(city);
    setShowLocationModal(false);
    setSearchQuery("");
    fetchWeatherData(city);
  };

  const openLocationModal = () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setShowLocationModal(true);
  };

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">날씨 정보를 불러오는 중...</Text>
      </ScreenContainer>
    );
  }

  if (!locationPermission) {
    return (
      <ScreenContainer className="items-center justify-center p-6">
        <IconSymbol name="location.fill" size={64} color={colors.muted} />
        <Text className="text-xl font-bold text-foreground mt-4">위치 권한 필요</Text>
        <Text className="text-muted text-center mt-2">
          날씨 정보를 제공하려면 위치 권한이 필요합니다.
        </Text>
        <TouchableOpacity
          onPress={requestLocationPermission}
          style={{ backgroundColor: colors.primary }}
          className="mt-6 px-6 py-3 rounded-full"
        >
          <Text className="text-white font-semibold">권한 요청</Text>
        </TouchableOpacity>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView className="flex-1">
        {/* 현재 날씨 카드 */}
        {currentWeather && (
          <View className="bg-weather p-6 rounded-3xl mx-4 mt-4">
            <View className="flex-row items-center justify-between mb-2">
              <Text className="text-white text-lg">{currentWeather.location}</Text>
              <TouchableOpacity onPress={openLocationModal} activeOpacity={0.7}>
                <IconSymbol name="location.fill" size={24} color="#ffffff" />
              </TouchableOpacity>
            </View>
            
            <View className="items-center my-6">
              <Text style={{ fontSize: 80 }}>{getWeatherIcon(currentWeather.condition)}</Text>
              <Text className="text-white text-6xl font-bold mt-4">
                {currentWeather.temperature}°
              </Text>
              <Text className="text-white text-xl mt-2">{currentWeather.condition}</Text>
              <Text className="text-white/80 text-base mt-1">
                체감 {currentWeather.feelsLike}°
              </Text>
            </View>

            <View className="flex-row justify-around mt-4">
              <View className="items-center">
                <Text className="text-white/70 text-sm">습도</Text>
                <Text className="text-white text-lg font-semibold mt-1">
                  {currentWeather.humidity}%
                </Text>
              </View>
              <View className="items-center">
                <Text className="text-white/70 text-sm">풍속</Text>
                <Text className="text-white text-lg font-semibold mt-1">
                  {currentWeather.windSpeed}m/s
                </Text>
              </View>
            </View>
          </View>
        )}

        {/* 시간별 예보 */}
        <View className="mt-6 px-4">
          <Text className="text-foreground text-lg font-bold mb-3">시간별 예보</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View className="flex-row gap-3">
              {hourlyForecast.map((hour, index) => (
                <View
                  key={index}
                  className="bg-surface rounded-2xl p-4 items-center"
                  style={{ width: 80 }}
                >
                  <Text className="text-foreground font-semibold">{hour.time}</Text>
                  <Text style={{ fontSize: 32 }} className="my-2">
                    {getWeatherIcon(hour.condition)}
                  </Text>
                  <Text className="text-foreground text-lg font-bold">
                    {hour.temperature}°
                  </Text>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* 주간 예보 */}
        <View className="mt-6 px-4 pb-6">
          <Text className="text-foreground text-lg font-bold mb-3">주간 예보</Text>
          <View className="bg-surface rounded-2xl p-4">
            {dailyForecast.map((day, index) => (
              <View
                key={index}
                className="flex-row items-center justify-between py-3"
                style={{
                  borderBottomWidth: index < dailyForecast.length - 1 ? 1 : 0,
                  borderBottomColor: colors.border,
                }}
              >
                <Text className="text-foreground font-semibold w-20">{day.day}</Text>
                <Text style={{ fontSize: 28 }}>{getWeatherIcon(day.condition)}</Text>
                <View className="flex-row items-center gap-3">
                  <Text className="text-foreground font-bold">{day.high}°</Text>
                  <Text className="text-muted">{day.low}°</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* API 키 안내 */}
        <View className="mx-4 mb-6 p-4 bg-warning/10 rounded-2xl border border-warning">
          <Text className="text-foreground font-semibold mb-2">📌 안내</Text>
          <Text className="text-muted text-sm leading-relaxed">
            현재 표시된 날씨 정보는 샘플 데이터입니다. 실제 날씨 정보를 사용하려면 공공데이터포털에서 기상청 API 인증키를 발급받아 설정해야 합니다.
          </Text>
        </View>
      </ScrollView>

      {/* 위치 검색 모달 */}
      <Modal
        visible={showLocationModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowLocationModal(false)}
      >
        <Pressable
          className="flex-1 justify-end"
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onPress={() => setShowLocationModal(false)}
        >
          <Pressable
            className="bg-background rounded-t-3xl"
            style={{ maxHeight: "80%" }}
            onPress={(e) => e.stopPropagation()}
          >
            {/* 모달 헤더 */}
            <View className="p-6 pb-4 border-b border-border">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-xl font-bold text-foreground">위치 선택</Text>
                <TouchableOpacity onPress={() => setShowLocationModal(false)} activeOpacity={0.7}>
                  <Text className="text-muted text-2xl">✕</Text>
                </TouchableOpacity>
              </View>

              {/* 검색 입력 */}
              <View className="flex-row items-center bg-surface rounded-2xl px-4 py-3">
                <IconSymbol name="location.fill" size={20} color={colors.muted} />
                <TextInput
                  className="flex-1 ml-3 text-foreground"
                  placeholder="도시 이름 검색..."
                  placeholderTextColor={colors.muted}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                  returnKeyType="search"
                />
                {searchQuery.length > 0 && (
                  <TouchableOpacity onPress={() => setSearchQuery("")} activeOpacity={0.7}>
                    <Text className="text-muted">✕</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* 도시 목록 */}
            <FlatList
              data={filteredCities}
              keyExtractor={(item) => item}
              contentContainerStyle={{ padding: 16 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => handleLocationSelect(item)}
                  activeOpacity={0.7}
                  className="bg-surface rounded-2xl p-4 mb-3"
                  style={{
                    borderWidth: selectedLocation === item ? 2 : 0,
                    borderColor: selectedLocation === item ? colors.weather : "transparent",
                  }}
                >
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center flex-1">
                      <IconSymbol name="location.fill" size={20} color={colors.weather} />
                      <Text className="text-foreground font-semibold ml-3">{item}</Text>
                    </View>
                    {selectedLocation === item && (
                      <View
                        className="w-6 h-6 rounded-full items-center justify-center"
                        style={{ backgroundColor: colors.weather }}
                      >
                        <Text className="text-white text-xs">✓</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <View className="items-center justify-center py-12">
                  <Text className="text-6xl mb-4">🔍</Text>
                  <Text className="text-muted text-center">
                    "{searchQuery}"에 대한 검색 결과가 없습니다
                  </Text>
                </View>
              }
            />
          </Pressable>
        </Pressable>
      </Modal>
    </ScreenContainer>
  );
}
