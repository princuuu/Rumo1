import { ScrollView, Text, View } from 'react-native';

const analyticsCards = [
  { label: 'Total Users', value: '24,891', delta: '+8.2%', tone: 'text-emerald-600' },
  { label: 'Active Listings', value: '6,342', delta: '+4.7%', tone: 'text-emerald-600' },
  { label: 'Pending Approvals', value: '182', delta: '-2.1%', tone: 'text-rose-600' },
  { label: 'Open Reports', value: '49', delta: '-12.4%', tone: 'text-emerald-600' },
];

const revenueStats = [
  { period: 'Today', value: 'INR 82,450' },
  { period: 'This Week', value: 'INR 4,98,200' },
  { period: 'This Month', value: 'INR 19,24,000' },
  { period: 'ARR Run Rate', value: 'INR 2.3 Cr' },
];

const userManagement = [
  { name: 'Aarav Mehta', email: 'aarav.m@flatmates.in', status: 'Active', role: 'Renter' },
  { name: 'Nisha Rao', email: 'nisha.r@flatmates.in', status: 'Suspended', role: 'Owner' },
  { name: 'Kabir Shah', email: 'kabir.s@flatmates.in', status: 'Active', role: 'Renter' },
  { name: 'Meera Jain', email: 'meera.j@flatmates.in', status: 'Flagged', role: 'Owner' },
];

const listingApprovals = [
  { id: 'LST-9032', title: '2 BHK in Indiranagar', owner: 'Ritu K.', price: 'INR 32,000' },
  { id: 'LST-9033', title: 'Studio in Kharadi', owner: 'Sahil P.', price: 'INR 16,500' },
  { id: 'LST-9034', title: '1 BHK in Powai', owner: 'Varun A.', price: 'INR 24,000' },
];

const reports = [
  { id: 'RPT-332', reason: 'Fake photos', listing: 'LST-9020', priority: 'High' },
  { id: 'RPT-333', reason: 'Harassment complaint', listing: 'CHAT-120', priority: 'Critical' },
  { id: 'RPT-334', reason: 'Duplicate listing', listing: 'LST-8991', priority: 'Medium' },
];

const verificationRequests = [
  { id: 'VER-1201', user: 'Diya S.', type: 'Owner KYC', submitted: '2h ago' },
  { id: 'VER-1202', user: 'Rohan T.', type: 'ID Verification', submitted: '5h ago' },
  { id: 'VER-1203', user: 'Anika M.', type: 'Owner KYC', submitted: '1d ago' },
];

export default function AdminDashboardScreen() {
  return (
    <ScrollView className="flex-1 bg-slate-100" showsVerticalScrollIndicator={false}>
      <View className="w-full max-w-7xl self-center px-4 py-8 md:px-6">
        <View className="mb-7 flex-row items-center justify-between rounded-2xl border border-slate-200 bg-white p-5">
          <View>
            <Text className="text-2xl font-bold text-slate-950 md:text-3xl">FlatMates Admin Dashboard</Text>
            <Text className="mt-1 text-slate-600">
              Monitor platform health, moderate content, and drive revenue operations.
            </Text>
          </View>
          <View className="rounded-full bg-indigo-600 px-4 py-2">
            <Text className="font-semibold text-white">Admin Panel</Text>
          </View>
        </View>

        <View className="mb-6 gap-4 md:flex-row md:flex-wrap">
          {analyticsCards.map((card) => (
            <View key={card.label} className="min-w-[210px] flex-1 rounded-2xl border border-slate-200 bg-white p-5">
              <Text className="text-sm font-medium text-slate-500">{card.label}</Text>
              <Text className="mt-2 text-3xl font-bold text-slate-900">{card.value}</Text>
              <Text className={`mt-2 text-sm font-semibold ${card.tone}`}>{card.delta} vs last week</Text>
            </View>
          ))}
        </View>

        <View className="mb-6 gap-4 lg:flex-row">
          <View className="flex-1 rounded-2xl border border-slate-200 bg-white p-5">
            <Text className="mb-4 text-lg font-bold text-slate-900">Revenue Stats</Text>
            <View className="gap-3">
              {revenueStats.map((item) => (
                <View
                  key={item.period}
                  className="flex-row items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <Text className="font-medium text-slate-600">{item.period}</Text>
                  <Text className="font-semibold text-slate-900">{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="flex-1 rounded-2xl border border-slate-200 bg-white p-5">
            <Text className="mb-4 text-lg font-bold text-slate-900">Verification Requests</Text>
            <View className="gap-3">
              {verificationRequests.map((request) => (
                <View
                  key={request.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <View className="mb-1 flex-row items-center justify-between">
                    <Text className="font-semibold text-slate-900">{request.user}</Text>
                    <Text className="text-xs text-slate-500">{request.id}</Text>
                  </View>
                  <Text className="text-sm text-slate-600">{request.type}</Text>
                  <Text className="mt-1 text-xs text-slate-500">Submitted {request.submitted}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
          <View className="mb-4 flex-row items-center justify-between">
            <Text className="text-lg font-bold text-slate-900">User Management</Text>
            <Text className="text-sm font-medium text-indigo-600">View all users</Text>
          </View>
          <View className="gap-3">
            {userManagement.map((user) => (
              <View
                key={user.email}
                className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 md:flex-row md:items-center md:justify-between"
              >
                <View>
                  <Text className="font-semibold text-slate-900">{user.name}</Text>
                  <Text className="text-sm text-slate-600">{user.email}</Text>
                </View>
                <View className="mt-2 flex-row gap-2 md:mt-0">
                  <Text className="rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700">
                    {user.role}
                  </Text>
                  <Text className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {user.status}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View className="mb-6 gap-4 lg:flex-row">
          <View className="flex-1 rounded-2xl border border-slate-200 bg-white p-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-slate-900">Listing Approvals</Text>
              <Text className="text-sm font-medium text-indigo-600">Moderate queue</Text>
            </View>
            <View className="gap-3">
              {listingApprovals.map((listing) => (
                <View
                  key={listing.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3"
                >
                  <View className="flex-row items-center justify-between">
                    <Text className="font-semibold text-slate-900">{listing.title}</Text>
                    <Text className="text-xs text-slate-500">{listing.id}</Text>
                  </View>
                  <Text className="mt-1 text-sm text-slate-600">Owner: {listing.owner}</Text>
                  <Text className="mt-1 text-sm font-semibold text-slate-800">{listing.price}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="flex-1 rounded-2xl border border-slate-200 bg-white p-5">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-slate-900">Reports Management</Text>
              <Text className="text-sm font-medium text-rose-600">Needs action</Text>
            </View>
            <View className="gap-3">
              {reports.map((item) => (
                <View key={item.id} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-semibold text-slate-900">{item.reason}</Text>
                    <Text className="text-xs text-slate-500">{item.id}</Text>
                  </View>
                  <Text className="mt-1 text-sm text-slate-600">Reference: {item.listing}</Text>
                  <Text className="mt-1 text-xs font-semibold text-rose-600">Priority: {item.priority}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
