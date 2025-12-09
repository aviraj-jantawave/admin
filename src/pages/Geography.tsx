import { useState, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Layout } from "../components/Layout";
import api from "../lib/api";
import { uploadAddressJson } from "../lib/api/address";
import { Upload, Search } from "lucide-react";
import {
  getStates,
  getDistricts,
  getBlocks,
  getVillages,
} from "../lib/api/user";

type Tab = "states" | "districts" | "blocks" | "villages";
const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  const date = new Date(dateString);
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
};

export const Geography = () => {
  const [activeTab, setActiveTab] = useState<Tab>("states");
  const [showUploadModal, setShowUploadModal] = useState(false);

  return (
    <Layout>
      <div className="mb-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Geography</h1>
            <p className="text-gray-600 mt-2">
              Manage states, districts, blocks, and villages
            </p>
          </div>
          <button
            onClick={() => setShowUploadModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            <Upload size={20} />
            <span>Upload JSON</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {["states", "districts", "blocks", "villages"].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as Tab)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Views */}
      {activeTab === "states" && <StatesTab />}
      {activeTab === "districts" && <DistrictsTab />}
      {activeTab === "blocks" && <BlocksTab />}
      {activeTab === "villages" && <VillagesTab />}

      {/* Upload Modal */}
      {showUploadModal && (
        <BulkUploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => setShowUploadModal(false)}
        />
      )}
    </Layout>
  );
};

const StatesTab = () => {
  const [searchTerm, setSearchTerm] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["states"],
    queryFn: getStates,
  });

  const states = data?.data || [];

  const filteredStates = useMemo(() => {
    return states.filter((s: any) =>
      s.state_name?.toLowerCase().includes(searchTerm.toLowerCase()),
    );
  }, [states, searchTerm]);

  return (
    <div className="space-y-4">
      {/* Search Bar */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
          size={20}
        />
        <input
          type="text"
          placeholder="Search states..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      <Table
        columns={["ID", "Name", "Created At"]}
        data={filteredStates.map((s: any) => ({
          id: s.id || s.state_id,
          name: s.state_name,
          "created at": formatDate(s.created_at),
        }))}
      />
    </div>
  );
};

const DistrictsTab = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("");

  const { data: statesData } = useQuery({
    queryKey: ["states"],
    queryFn: getStates,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["districts"],
    queryFn: getDistricts,
  });

  const states = statesData?.data || [];
  const districts = data?.data || [];

  const filteredDistricts = useMemo(() => {
    return districts.filter((d: any) => {
      const matchesSearch = d.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesState = !selectedState || d.state?.name === selectedState;
      return matchesSearch && matchesState;
    });
  }, [districts, searchTerm, selectedState]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search districts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={selectedState}
          onChange={(e) => setSelectedState(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All States</option>
          {states.map((s: any) => (
            <option key={s.id || s.state_id} value={s.state_name}>
              {s.state_name}
            </option>
          ))}
        </select>
      </div>

      <Table
        columns={["ID", "Name", "State", "CREATED_AT"]}
        data={filteredDistricts.map((d: any) => ({
          id: d.id,
          name: d.name,
          state: d.state?.name || "-",
          created_at: formatDate(d.created_at),
        }))}
      />
    </div>
  );
};

const BlocksTab = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");

  const { data: statesData } = useQuery({
    queryKey: ["states"],
    queryFn: getStates,
  });

  const { data: districtsData } = useQuery({
    queryKey: ["districts"],
    queryFn: getDistricts,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["blocks"],
    queryFn: getBlocks,
  });

  const states = statesData?.data || [];
  const districts = districtsData?.data || [];
  const blocks = data?.data || [];

  // Filter districts based on selected state
  const filteredDistrictsForDropdown = useMemo(() => {
    if (!selectedState) return districts;
    return districts.filter((d: any) => d.state?.name === selectedState);
  }, [districts, selectedState]);

  const filteredBlocks = useMemo(() => {
    return blocks.filter((b: any) => {
      const matchesSearch = b.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesState =
        !selectedState || b.district?.state?.name === selectedState;
      const matchesDistrict =
        !selectedDistrict || b.district?.name === selectedDistrict;
      return matchesSearch && matchesState && matchesDistrict;
    });
  }, [blocks, searchTerm, selectedState, selectedDistrict]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search blocks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={selectedState}
          onChange={(e) => {
            setSelectedState(e.target.value);
            setSelectedDistrict(""); // Reset district when state changes
          }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All States</option>
          {states.map((s: any) => (
            <option key={s.id || s.state_id} value={s.state_name}>
              {s.state_name}
            </option>
          ))}
        </select>
        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={!selectedState}
        >
          <option value="">All Districts</option>
          {filteredDistrictsForDropdown.map((d: any) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <Table
        columns={["ID", "Name", "District", "State", "CREATED_AT"]}
        data={filteredBlocks.map((b: any) => ({
          id: b.id,
          name: b.name,
          district: b.district?.name || "-",
          state: b.district?.state?.name || "-",
          created_at: formatDate(b.created_at),
        }))}
      />
    </div>
  );
};

const VillagesTab = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedBlock, setSelectedBlock] = useState("");

  const { data: statesData } = useQuery({
    queryKey: ["states"],
    queryFn: getStates,
  });

  const { data: districtsData } = useQuery({
    queryKey: ["districts"],
    queryFn: getDistricts,
  });

  const { data: blocksData } = useQuery({
    queryKey: ["blocks"],
    queryFn: getBlocks,
  });

  const { data, isLoading } = useQuery({
    queryKey: ["villages"],
    queryFn: getVillages,
  });

  const states = statesData?.data || [];
  const districts = districtsData?.data || [];
  const blocks = blocksData?.data || [];
  const villages = data?.data || [];

  // Filter districts based on selected state
  const filteredDistrictsForDropdown = useMemo(() => {
    if (!selectedState) return districts;
    return districts.filter((d: any) => d.state?.name === selectedState);
  }, [districts, selectedState]);

  // Filter blocks based on selected district
  const filteredBlocksForDropdown = useMemo(() => {
    if (!selectedDistrict) return blocks;
    return blocks.filter((b: any) => b.district?.name === selectedDistrict);
  }, [blocks, selectedDistrict]);

  const filteredVillages = useMemo(() => {
    return villages.filter((v: any) => {
      const matchesSearch = v.name
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase());
      const matchesState =
        !selectedState || v.block?.district?.state?.name === selectedState;
      const matchesDistrict =
        !selectedDistrict || v.block?.district?.name === selectedDistrict;
      const matchesBlock = !selectedBlock || v.block?.name === selectedBlock;
      return matchesSearch && matchesState && matchesDistrict && matchesBlock;
    });
  }, [villages, searchTerm, selectedState, selectedDistrict, selectedBlock]);

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search villages..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={selectedState}
          onChange={(e) => {
            setSelectedState(e.target.value);
            setSelectedDistrict("");
            setSelectedBlock("");
          }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All States</option>
          {states.map((s: any) => (
            <option key={s.id || s.state_id} value={s.state_name}>
              {s.state_name}
            </option>
          ))}
        </select>
        <select
          value={selectedDistrict}
          onChange={(e) => {
            setSelectedDistrict(e.target.value);
            setSelectedBlock("");
          }}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={!selectedState}
        >
          <option value="">All Districts</option>
          {filteredDistrictsForDropdown.map((d: any) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          value={selectedBlock}
          onChange={(e) => setSelectedBlock(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          disabled={!selectedDistrict}
        >
          <option value="">All Blocks</option>
          {filteredBlocksForDropdown.map((b: any) => (
            <option key={b.id} value={b.name}>
              {b.name}
            </option>
          ))}
        </select>
      </div>

      <Table
        columns={["ID", "Name", "Block", "District", "State", "CREATED_AT"]}
        data={filteredVillages.map((v: any) => ({
          id: v.id,
          name: v.name,
          block: v.block?.name || "-",
          district: v.block?.district?.name || "-",
          state: v.block?.district?.state?.name || "-",
          created_at: formatDate(v.created_at),
        }))}
      />
    </div>
  );
};

/* ---------- Reusable Table ---------- */
const Table = ({
  columns,
  data,
}: {
  columns: string[];
  data: Record<string, any>[];
}) => {
  const isLoading = !data;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr className="odd:bg-white  even:bg-gray-50 border-b  border-gray-200">
            {columns.map((col) => (
              <th
                key={col}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {isLoading ? (
            <tr className="odd:bg-white even:bg-gray-50  border-b  border-gray-200">
              <td
                colSpan={columns.length}
                className="px-6 py-12 text-center text-gray-500"
              >
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr className="odd:bg-white  even:bg-gray-50  border-b  border-gray-200">
              <td
                colSpan={columns.length}
                className="px-6 py-12 text-center text-gray-500"
              >
                No records found
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={i}
                className="hover:bg-gray-50 odd:bg-white  even:bg-gray-50  border-b  border-gray-200"
              >
                {columns.map((col) => (
                  <td
                    key={col}
                    className="px-6 py-4 text-gray-700 whitespace-nowrap"
                  >
                    {row[col.toLowerCase()] ?? "-"}
                  </td>
                ))}
                <td className="px-6 py-4 text-right">
                  <DeleteButton id={row.id} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

const DeleteButton = ({ id }: { id: string | number }) => {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const confirmed = window.confirm(
        "⚠️ Are you sure you want to delete this entry?",
      );
      if (!confirmed) return;
      return await deleteAddressItem("villages", id); // You can dynamically set this based on activeTab later
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      alert("✅ Deleted successfully");
    },
    onError: (error: any) => {
      console.error("Delete failed:", error);
      alert(error.message || "Failed to delete record");
    },
  });

  return (
    <button
      onClick={() => deleteMutation.mutate()}
      className="text-red-600 hover:text-red-800 font-medium"
    >
      Delete
    </button>
  );
};

/* ---------- Bulk Upload Modal ---------- */
const BulkUploadModal = ({ onClose, onSuccess }: any) => {
  const [jsonInput, setJsonInput] = useState("");
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async () => {
      try {
        const cleaned = jsonInput
          .replace(/[\u201C\u201D]/g, '"') // replace curly double quotes
          .replace(/[\u2018\u2019]/g, "'") // replace curly single quotes
          .trim();
        const parsed = JSON.parse(cleaned);
        return await uploadAddressJson(parsed);
      } catch (err) {
        console.log("Error", err);
        throw new Error("Invalid JSON format. Please fix and try again.");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(); // refresh all cached lists
      onSuccess();
    },
    onError: (error: any) => {
      console.error("Upload failed:", error);
      alert(error.message || "Upload failed. Please check your JSON format.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    uploadMutation.mutate();
  };

  const exampleJson = `{
  "state_id": "4",
  "districts": {
    "Vaishali": {
      "blocks": {
        "Jandaha": ["Village 1", "Village 2"],
        "Hajipur": ["Village 3"]
      }
    }
  }
}`;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-3xl w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          Upload Address Hierarchy (JSON)
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              JSON Data
            </label>
            <textarea
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={14}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              placeholder={exampleJson}
              required
            />
            <p className="text-xs text-gray-500 mt-2">
              Paste valid JSON. Must include <code>state_id</code>,{" "}
              <code>district_id</code>, or <code>block_id</code>.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploadMutation.isPending}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400"
            >
              {uploadMutation.isPending ? "Uploading..." : "Upload JSON"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
