import { LayoutGrid, List, Search } from 'lucide-react';

export default function FilterBar({ view, setView, filters, setFilters }) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          className="pl-8 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white w-52"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
        />
      </div>

      {/* Priority filter */}
      <select
        className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        value={filters.priority}
        onChange={e => setFilters(f => ({ ...f, priority: e.target.value }))}
      >
        <option value="all">All Priorities</option>
        <option value="high">High</option>
        <option value="medium">Medium</option>
        <option value="low">Low</option>
      </select>

      {/* View toggle */}
      <div className="flex border border-gray-200 rounded-lg overflow-hidden bg-white ml-auto">
        <button
          onClick={() => setView('board')}
          className={`flex items-center gap-1.5 px-3 py-2 text-sm transition-colors ${
            view === 'board' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <LayoutGrid size={15} /> Board
        </button>
        <button
          onClick={() => setView('list')}
          className={`flex items-center gap-1.5 px-3 py-2 text-sm transition-colors border-l border-gray-200 ${
            view === 'list' ? 'bg-indigo-600 text-white' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <List size={15} /> List
        </button>
      </div>
    </div>
  );
}
