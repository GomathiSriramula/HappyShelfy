import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { inventoryApi, InventoryItem, Stats } from '../services/api';
import { StatCard } from './StatCard';
import { InventoryTable } from './InventoryTable';
import { ItemModal } from './ItemModal';
import { AlertCard } from './AlertCard';
import { ForecastChart } from './ForecastChart';
import { RecentActivity } from './RecentActivity';
import Sidebar from './Sidebar';
import { LogOut, Plus, Package, AlertTriangle, Leaf, Download, RefreshCw } from 'lucide-react';

export const Dashboard = () => {
  const { user, logout } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [itemsData, statsData] = await Promise.all([
        inventoryApi.getItems(),
        inventoryApi.getStats(),
      ]);
      setItems(itemsData);
      setStats(statsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    } finally {
      setIsLoading(false);
      // update lastUpdated when load completes (covers initial load too)
      setLastUpdated(new Date().toLocaleString());
      setIsRefreshing(false);
    }
  };

  const handleRefresh = async () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    try {
      await loadData();
    } catch (e) {
      // loadData already logs errors
    } finally {
      setIsRefreshing(false);
      setLastUpdated(new Date().toLocaleString());
    }
  };

  const handleAddItem = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleEditItem = (item: InventoryItem) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDeleteItem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      await inventoryApi.deleteItem(id);
      await loadData();
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  const handleSaveItem = async (itemData: Partial<InventoryItem>) => {
    try {
      if (editingItem) {
        await inventoryApi.updateItem(editingItem.id, itemData);
      } else {
        await inventoryApi.createItem(itemData as any);
      }
      await loadData();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to save item:', error);
      throw error;
    }
  };

  const getLowStockItems = () => {
    return items.filter((item) => {
      const daysLeft = item.daily_usage > 0 ? item.quantity / item.daily_usage : 999;
      return daysLeft < 3;
    });
  };

  const getExpiringSoonItems = () => {
    return items.filter((item) => {
      if (!item.expiry_date) return false;
      const daysToExpiry = Math.ceil(
        (new Date(item.expiry_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysToExpiry >= 0 && daysToExpiry < 7;
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">Loading...</div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar mobileOpen={false} onClose={() => {}} />

      <div className="flex-1 flex flex-col">
        <nav className="bg-white border-b border-gray-200 sticky top-0 z-30">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center gap-3">
                <div className="bg-green-100 p-2 rounded-lg">
                  <Leaf className="w-6 h-6 text-green-600" />
                </div>
                <h1 className="text-xl font-bold text-gray-800">HappyShelf</h1>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-gray-700 hidden md:inline">Welcome, {user?.name}</span>
                <button
                  onClick={logout}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </nav>

        <main className="flex-1 overflow-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Top stat cards + toolbar */}
        <div className="mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <StatCard
              title="Total Items"
              value={stats?.totalItems || 0}
              icon={<Package className="w-6 h-6" />}
              color="green"
            />
            <StatCard
              title="Critical Stock"
              value={stats?.lowStockItems || 0}
              icon={<AlertTriangle className="w-6 h-6" />}
              color="orange"
            />
            <StatCard
              title="Predicted Savings"
              value={15430}
              icon={<Download className="w-6 h-6" />}
              color="green"
            />
            <StatCard
              title="Carbon Reduced"
              value={2}
              icon={<Leaf className="w-6 h-6" />}
              color="green"
            />
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">Last updated: {lastUpdated ?? 'just now'}</div>
            <div className="flex items-center gap-2">
                <button
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className={`flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 ${isRefreshing ? 'opacity-75 cursor-not-allowed' : ''}`}
                >
                  <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                  {isRefreshing ? 'Refreshing...' : 'Refresh'}
                </button>
              <button
                onClick={() => alert('Export not implemented')}
                className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
              <button
                onClick={handleAddItem}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
              >
                <Plus className="w-5 h-5" />
                Add Item
              </button>
            </div>
          </div>
        </div>

        {/* Main content: chart + recent activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Coffee Beans Inventory Forecast</h3>
            <ForecastChart items={items} />
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
            <RecentActivity items={items} stats={stats} />
          </div>
        </div>

        {(getLowStockItems().length > 0 || getExpiringSoonItems().length > 0) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {getLowStockItems().length > 0 && (
              <AlertCard title="Low Stock Items" items={getLowStockItems()} type="stock" />
            )}
            {getExpiringSoonItems().length > 0 && (
              <AlertCard title="Expiring Soon" items={getExpiringSoonItems()} type="expiry" />
            )}
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-800">Inventory</h2>
            <button
              onClick={handleAddItem}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
            >
              <Plus className="w-5 h-5" />
              Add Item
            </button>
          </div>
          <InventoryTable
            items={items}
            onEdit={handleEditItem}
            onDelete={handleDeleteItem}
          />
        </div>
      </main>
      </div>

      {isModalOpen && (
        <ItemModal
          item={editingItem}
          onSave={handleSaveItem}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </div>
  );
};
