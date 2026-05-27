import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedPressable } from '@/components/ui/animated-pressable';
import { FadeIn } from '@/components/ui/fade-in';
import { AppTheme } from '@/constants/theme';

type Listing = {
  id: string;
  title: string;
  area: string;
  city: string;
  rent: number;
  bhk: 'Studio' | '1 BHK' | '2 BHK' | '3 BHK';
  furnishing: 'Furnished' | 'Semi-furnished' | 'Unfurnished';
  image: string;
};

const LISTINGS: Listing[] = [
  {
    id: 'f1',
    title: 'Sunny 2 BHK with Balcony',
    area: 'Koramangala',
    city: 'Bangalore',
    rent: 26500,
    bhk: '2 BHK',
    furnishing: 'Furnished',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f2',
    title: 'Compact Studio near Metro',
    area: 'Baner',
    city: 'Pune',
    rent: 14500,
    bhk: 'Studio',
    furnishing: 'Semi-furnished',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f3',
    title: 'Modern 1 BHK for Professionals',
    area: 'Hitech City',
    city: 'Hyderabad',
    rent: 19800,
    bhk: '1 BHK',
    furnishing: 'Furnished',
    image: 'https://images.unsplash.com/photo-1460317442991-0ec209397118?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f4',
    title: 'Spacious 3 BHK in Gated Society',
    area: 'Powai',
    city: 'Mumbai',
    rent: 42000,
    bhk: '3 BHK',
    furnishing: 'Semi-furnished',
    image: 'https://images.unsplash.com/photo-1560185007-5f0bb1866cab?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f5',
    title: 'Budget Friendly 1 BHK',
    area: 'Dwarka',
    city: 'Delhi',
    rent: 13500,
    bhk: '1 BHK',
    furnishing: 'Unfurnished',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f6',
    title: 'Designer Studio with City View',
    area: 'Indiranagar',
    city: 'Bangalore',
    rent: 23000,
    bhk: 'Studio',
    furnishing: 'Furnished',
    image: 'https://images.unsplash.com/photo-1493666438817-866a91353ca9?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f7',
    title: 'Family 2 BHK near IT Park',
    area: 'Kharadi',
    city: 'Pune',
    rent: 25200,
    bhk: '2 BHK',
    furnishing: 'Semi-furnished',
    image: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f8',
    title: 'Premium 2 BHK with Amenities',
    area: 'Gachibowli',
    city: 'Hyderabad',
    rent: 31200,
    bhk: '2 BHK',
    furnishing: 'Furnished',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f9',
    title: 'Cozy 1 BHK in Quiet Lane',
    area: 'Andheri East',
    city: 'Mumbai',
    rent: 21000,
    bhk: '1 BHK',
    furnishing: 'Unfurnished',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f10',
    title: 'Move-in Ready 2 BHK Apartment',
    area: 'Saket',
    city: 'Delhi',
    rent: 27500,
    bhk: '2 BHK',
    furnishing: 'Furnished',
    image: 'https://images.unsplash.com/photo-1501183638710-841dd1904471?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f11',
    title: 'Stylish 3 BHK with Workspace',
    area: 'Whitefield',
    city: 'Bangalore',
    rent: 39500,
    bhk: '3 BHK',
    furnishing: 'Furnished',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1200&q=80',
  },
  {
    id: 'f12',
    title: 'Practical Studio for Students',
    area: 'Viman Nagar',
    city: 'Pune',
    rent: 12400,
    bhk: 'Studio',
    furnishing: 'Unfurnished',
    image: 'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1200&q=80',
  },
];

const cityOptions = ['All', 'Bangalore', 'Pune', 'Hyderabad', 'Mumbai', 'Delhi'];
const bhkOptions = ['All', 'Studio', '1 BHK', '2 BHK', '3 BHK'];
const furnishingOptions = ['All', 'Furnished', 'Semi-furnished', 'Unfurnished'];
const budgetOptions = ['All', 'Below 15k', '15k - 25k', '25k+'];

const ITEMS_PER_PAGE = 6;

function inBudget(rent: number, budget: string) {
  if (budget === 'Below 15k') return rent < 15000;
  if (budget === '15k - 25k') return rent >= 15000 && rent <= 25000;
  if (budget === '25k+') return rent > 25000;
  return true;
}

export default function SearchResultsScreen() {
  const [query, setQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('All');
  const [selectedBhk, setSelectedBhk] = useState('All');
  const [selectedFurnishing, setSelectedFurnishing] = useState('All');
  const [selectedBudget, setSelectedBudget] = useState('All');
  const [activePage, setActivePage] = useState(1);

  const filteredListings = useMemo(() => {
    const normalized = query.trim().toLowerCase();

    return LISTINGS.filter((listing) => {
      const matchesQuery =
        normalized.length === 0 ||
        listing.title.toLowerCase().includes(normalized) ||
        listing.area.toLowerCase().includes(normalized) ||
        listing.city.toLowerCase().includes(normalized);

      const matchesCity = selectedCity === 'All' || listing.city === selectedCity;
      const matchesBhk = selectedBhk === 'All' || listing.bhk === selectedBhk;
      const matchesFurnishing = selectedFurnishing === 'All' || listing.furnishing === selectedFurnishing;
      const matchesBudget = inBudget(listing.rent, selectedBudget);

      return matchesQuery && matchesCity && matchesBhk && matchesFurnishing && matchesBudget;
    });
  }, [query, selectedCity, selectedBhk, selectedFurnishing, selectedBudget]);

  const totalPages = Math.max(1, Math.ceil(filteredListings.length / ITEMS_PER_PAGE));
  const safePage = Math.min(activePage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedListings = filteredListings.slice(startIndex, startIndex + ITEMS_PER_PAGE);

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  const FilterGroup = ({
    label,
    options,
    selected,
    onSelect,
  }: {
    label: string;
    options: string[];
    selected: string;
    onSelect: (value: string) => void;
  }) => (
    <View className="mb-6">
      <Text className="mb-3 text-sm font-semibold text-slate-900">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((option) => {
          const isActive = selected === option;
          return (
            <AnimatedPressable
              key={option}
              onPress={() => {
                onSelect(option);
                setActivePage(1);
              }}
              className={`rounded-full border px-3 py-2 ${
                isActive ? 'border-brand-600 bg-brand-600' : 'border-slate-200 bg-white'
              }`}
            >
              <Text className={`text-xs font-semibold ${isActive ? 'text-white' : 'text-slate-700'}`}>
                {option}
              </Text>
            </AnimatedPressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-slate-50" edges={['top']}>
    <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
      <View className="px-5 pb-10 pt-2">
        <FadeIn index={0}>
          <Text className="text-3xl font-extrabold tracking-tight text-slate-950">Explore listings</Text>
          <Text className="mt-2 text-base text-slate-600">
            Search neighborhoods, filter by budget and furnishing, then discover your next home.
          </Text>
        </FadeIn>

        <FadeIn index={1}>
        <View className="mt-6 flex-row items-center gap-3 rounded-2xl border border-slate-100 bg-white p-3 shadow-sm">
          <Ionicons name="search" size={20} color={AppTheme.colors.primary} />
          <TextInput
            value={query}
            onChangeText={(text) => {
              setQuery(text);
              setActivePage(1);
            }}
            placeholder="Search by city, area, or listing title"
            placeholderTextColor={AppTheme.colors.textMuted}
            className="flex-1 text-base text-slate-900"
          />
        </View>
        </FadeIn>

        <View className="mt-6 gap-4">
          <FadeIn index={2}>
          <View className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
            <Text className="mb-5 text-lg font-bold text-slate-900">Filters</Text>
            <FilterGroup label="City" options={cityOptions} selected={selectedCity} onSelect={setSelectedCity} />
            <FilterGroup label="BHK Type" options={bhkOptions} selected={selectedBhk} onSelect={setSelectedBhk} />
            <FilterGroup
              label="Furnishing"
              options={furnishingOptions}
              selected={selectedFurnishing}
              onSelect={setSelectedFurnishing}
            />
            <FilterGroup
              label="Budget"
              options={budgetOptions}
              selected={selectedBudget}
              onSelect={setSelectedBudget}
            />

            <AnimatedPressable
              onPress={() => {
                setSelectedCity('All');
                setSelectedBhk('All');
                setSelectedFurnishing('All');
                setSelectedBudget('All');
                setQuery('');
                setActivePage(1);
              }}
              className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
            >
              <Text className="text-center font-semibold text-slate-700">Reset Filters</Text>
            </AnimatedPressable>
          </View>
          </FadeIn>

          <View className="gap-4">
            <FadeIn index={3}>
            <View className="rounded-3xl border border-slate-100 bg-white p-4 shadow-sm">
              <View className="flex-row items-center justify-between">
                <Text className="text-base font-semibold text-slate-900">{filteredListings.length} listings found</Text>
                <Text className="text-sm text-slate-500">
                  Page {safePage} of {totalPages}
                </Text>
              </View>
            </View>
            </FadeIn>

            <View className="gap-4">
              {paginatedListings.map((listing, index) => (
                <FadeIn key={listing.id} index={index + 4}>
                <AnimatedPressable
                  onPress={() => router.push('/flat-details')}
                  className="overflow-hidden rounded-3xl border border-slate-100 bg-white shadow-sm"
                >
                  <Image source={{ uri: listing.image }} contentFit="cover" className="h-48 w-full" transition={300} />
                  <View className="p-4">
                    <Text className="text-xl font-extrabold text-slate-900">INR {listing.rent.toLocaleString()}/mo</Text>
                    <Text className="mt-1 text-base font-semibold text-slate-800">{listing.title}</Text>
                    <Text className="mt-1 text-sm text-slate-500">
                      {listing.area}, {listing.city}
                    </Text>
                    <View className="mt-3 flex-row flex-wrap gap-2">
                      <Text className="rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700">
                        {listing.bhk}
                      </Text>
                      <Text className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                        {listing.furnishing}
                      </Text>
                    </View>
                  </View>
                </AnimatedPressable>
                </FadeIn>
              ))}
            </View>

            {paginatedListings.length === 0 ? (
              <View className="rounded-2xl border border-dashed border-slate-300 bg-white p-10">
                <Text className="text-center text-base text-slate-600">
                  No listings match your current search and filters.
                </Text>
              </View>
            ) : null}

            <View className="rounded-2xl border border-slate-200 bg-white p-4">
              <Text className="mb-3 text-base font-semibold text-slate-900">Map View (Integration Placeholder)</Text>
              <View className="h-56 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
                <Text className="text-slate-600">Interactive map will be integrated here (Google Maps/Mapbox).</Text>
              </View>
            </View>

            <View className="mb-2 flex-row flex-wrap items-center gap-2">
              <AnimatedPressable
                onPress={() => setActivePage((prev) => Math.max(1, prev - 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5"
              >
                <Text className="font-semibold text-slate-700">Previous</Text>
              </AnimatedPressable>

              {pageNumbers.map((page) => (
                <AnimatedPressable
                  key={page}
                  onPress={() => setActivePage(page)}
                  className={`rounded-xl border px-3 py-2.5 ${
                    page === safePage ? 'border-brand-600 bg-brand-600' : 'border-slate-200 bg-white'
                  }`}
                >
                  <Text className={`font-semibold ${page === safePage ? 'text-white' : 'text-slate-700'}`}>{page}</Text>
                </AnimatedPressable>
              ))}

              <AnimatedPressable
                onPress={() => setActivePage((prev) => Math.min(totalPages, prev + 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5"
              >
                <Text className="font-semibold text-slate-700">Next</Text>
              </AnimatedPressable>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
    </SafeAreaView>
  );
}
