import Ionicons from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  useColorScheme,
} from 'react-native';
import { CategoryPill } from '../../components/CategoryPill';
import { ItemCard } from '../../components/ItemCard';
import { ItemDateRangeFilter } from '../../components/ItemDateRangeFilter';
import { ItemStatusFilter, type ItemStatus } from '../../components/ItemStatusFilter';
import { SearchBar } from '../../components/SearchBar';
import { useItemReports } from '../../state/ItemReports';
import { getAccentColors } from '../../theme/colors';
import { filterItems, getFoundItemCategories, getFoundItems, getLostItems, type ItemFilters, type ItemReport } from '../../utils';

const categories = ['', ...getFoundItemCategories()];

export default function StartPage() {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [dateRange, setDateRange] = useState<Pick<ItemFilters, 'fromDate' | 'toDate'>>({});
  const [status, setStatus] = useState<ItemStatus>('lost');
  const { reports } = useItemReports();
  const filters = { category, query, ...dateRange };
  const local = filterItems(reports, filters);
  const lost = [
    ...local.filter((item) => item.status === 'Lost'),
    ...getLostItems(filters).map<ItemReport>((item) => ({ ...item, status: 'Lost' })),
  ];
  const found = [
    ...local.filter((item) => item.status === 'Found'),
    ...getFoundItems(filters).map<ItemReport>((item) => ({ ...item, status: 'Found' })),
  ];
  const counts = { lost: lost.length, found: found.length, all: lost.length + found.length };
  const itemsByStatus = {
    lost,
    found,
    all: [...lost, ...found].sort((first, second) => Date.parse(second.createdAt) - Date.parse(first.createdAt)),
  };
  const dark = useColorScheme() === 'dark';
  const { accent, onAccent } = getAccentColors(dark);
  const filtersApplied = Boolean(query.trim() || category || dateRange.fromDate || dateRange.toDate);
  const textColor = dark ? '#F1F5F9' : '#0F172A';
  const mutedColor = dark ? '#CBD5E1' : '#475569';
  const items = itemsByStatus[status];
  const heading = { lost: 'Lost items', found: 'Found items', all: 'All items' }[status];

  return (
    <View style={[styles.screen, { backgroundColor: dark ? '#0F172A' : '#F8FAFC' }]}>
      <FlatList
        style={styles.itemList}
        data={items}
        keyExtractor={(item) => item.id}
        bounces={false}
        overScrollMode="never"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.results}
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <View style={styles.filters}>
              <View style={styles.filterRow}>
                <View style={styles.statusFilter}>
                  <ItemStatusFilter value={status} counts={counts} onChange={setStatus} />
                </View>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={filtersApplied ? 'Item filters, filters applied' : 'Item filters'}
                  accessibilityState={{ expanded: filtersOpen }}
                  onPress={() => setFiltersOpen((open) => !open)}
                  style={({ pressed }) => [
                    styles.filterButton,
                    {
                      backgroundColor: filtersOpen || filtersApplied ? accent : dark ? '#202020' : '#E2E8F0',
                      opacity: pressed ? 0.75 : 1,
                    },
                  ]}
                >
                  <Ionicons
                    name="options-outline"
                    color={filtersOpen || filtersApplied ? onAccent : textColor}
                    size={22}
                    accessible={false}
                  />
                </Pressable>
              </View>

              {filtersOpen && (
                <View style={styles.filterPanel}>
                  <SearchBar placeholder="Search items, brands, places…" value={query} onChangeText={setQuery} />
                  <View style={styles.categories}>
                    {categories.map((option) => (
                      <CategoryPill
                        key={option}
                        label={option || 'All'}
                        selected={category === option}
                        onPress={() => setCategory(option)}
                      />
                    ))}
                  </View>
                  <ItemDateRangeFilter value={dateRange} onChange={setDateRange} />
                </View>
              )}
            </View>
            <View style={styles.listHeading}>
              <Text accessibilityRole="header" style={[styles.heading, { color: textColor }]}>{heading}</Text>
              <Text style={{ color: mutedColor }}>{items.length} {items.length === 1 ? 'item' : 'items'}</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <Text accessibilityLiveRegion="polite" style={[styles.listInset, { color: mutedColor }]}>
            No items match your filters.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.listInset}>
            <ItemCard item={item} />
          </View>
        )}
      />
    </View>
  );
}

// Keep browser scroll gestures within the feed, including at the list boundaries.
const webScrollBoundary = Platform.OS === 'web' ? { overscrollBehaviorY: 'none' } : undefined;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    ...webScrollBoundary,
  },
  filters: {
    gap: 12,
    padding: 16,
    paddingBottom: 12,
  },
  filterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusFilter: {
    flex: 1,
  },
  filterButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterPanel: {
    gap: 12,
  },
  categories: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  itemList: {
    flex: 1,
    minHeight: 0,
    ...webScrollBoundary,
  },
  results: {
    gap: 10,
    paddingBottom: 16,
  },
  listInset: { paddingHorizontal: 16 },
  listHeader: { gap: 10 },
  listHeading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
    paddingHorizontal: 16,
  },
  heading: { fontSize: 21, fontWeight: '700' },
});
