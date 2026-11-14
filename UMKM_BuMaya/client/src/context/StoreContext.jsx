import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { 
  initialMenu, 
  initialBahan, 
  initialPesanan, 
  initialPengeluaran, 
  initialPemasukanManual 
} from '../data/initialSeed';
import { toISODate } from '../utils/formatters';

const StoreContext = createContext();

export const StoreProvider = ({ children }) => {
  // Menu
  const [menu, setMenu] = useState(() => {
    try {
      const saved = localStorage.getItem('family_kupi_menu');
      return saved ? JSON.parse(saved) : initialMenu;
    } catch {
      return initialMenu;
    }
  });

  // Bahan (Stok)
  const [bahan, setBahan] = useState(() => {
    try {
      const saved = localStorage.getItem('family_kupi_bahan');
      return saved ? JSON.parse(saved) : initialBahan;
    } catch {
      return initialBahan;
    }
  });

  // Pesanan
  const [pesanan, setPesanan] = useState(() => {
    try {
      const saved = localStorage.getItem('family_kupi_pesanan');
      return saved ? JSON.parse(saved) : initialPesanan;
    } catch {
      return initialPesanan;
    }
  });

  // Pengeluaran
  const [pengeluaran, setPengeluaran] = useState(() => {
    try {
      const saved = localStorage.getItem('family_kupi_pengeluaran');
      return saved ? JSON.parse(saved) : initialPengeluaran;
    } catch {
      return initialPengeluaran;
    }
  });

  // Pemasukan Manual
  const [pemasukanManual, setPemasukanManual] = useState(() => {
    try {
      const saved = localStorage.getItem('family_kupi_pemasukan_manual');
      return saved ? JSON.parse(saved) : initialPemasukanManual;
    } catch {
      return initialPemasukanManual;
    }
  });

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('family_kupi_menu', JSON.stringify(menu));
  }, [menu]);

  useEffect(() => {
    localStorage.setItem('family_kupi_bahan', JSON.stringify(bahan));
  }, [bahan]);

  useEffect(() => {
    localStorage.setItem('family_kupi_pesanan', JSON.stringify(pesanan));
  }, [pesanan]);

  useEffect(() => {
    localStorage.setItem('family_kupi_pengeluaran', JSON.stringify(pengeluaran));
  }, [pengeluaran]);

  useEffect(() => {
    localStorage.setItem('family_kupi_pemasukan_manual', JSON.stringify(pemasukanManual));
  }, [pemasukanManual]);

  // Combined Pemasukan: Otomatis dari Pesanan Selesai + Manual
  const pemasukan = useMemo(() => {
    const listOtomatis = pesanan
      .filter((p) => p.status === 'Selesai')
      .map((p) => ({
        id: `penjualan-${p.id}`,
        tanggal: toISODate(p.created_at),
        sumber: 'Penjualan',
        keterangan: `Pesanan #${p.id} - ${p.nama_pelanggan || 'Pelanggan Walk-in'}`,
        jumlah: p.total_harga,
        pesanan_id: p.id,
        created_at: p.created_at,
        isAuto: true,
      }));

    const listManual = pemasukanManual.map((m) => ({
      ...m,
      isAuto: false,
    }));

    // Sort by created_at or tanggal desc
    return [...listOtomatis, ...listManual].sort((a, b) => {
      const dateA = new Date(a.created_at || a.tanggal).getTime();
      const dateB = new Date(b.created_at || b.tanggal).getTime();
      return dateB - dateA;
    });
  }, [pesanan, pemasukanManual]);

  // Stok alerts (Menipis or Habis)
  const stokAlertCount = useMemo(() => {
    return bahan.filter((b) => Number(b.jumlah) <= Number(b.batas_minimum)).length;
  }, [bahan]);

  // CRUD Menu
  const addMenu = (item) => {
    const newId = menu.length > 0 ? Math.max(...menu.map((m) => m.id)) + 1 : 1;
    const newItem = {
      id: newId,
      ...item,
      harga: Number(item.harga),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setMenu((prev) => [newItem, ...prev]);
    return newItem;
  };

  const updateMenu = (id, updatedData) => {
    setMenu((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, ...updatedData, harga: Number(updatedData.harga ?? m.harga), updated_at: new Date().toISOString() }
          : m
      )
    );
  };

  const deleteMenu = (id) => {
    setMenu((prev) => prev.filter((m) => m.id !== id));
  };

  const toggleMenuStatus = (id) => {
    setMenu((prev) =>
      prev.map((m) =>
        m.id === id
          ? { ...m, status: m.status === 'Tersedia' ? 'Habis' : 'Tersedia', updated_at: new Date().toISOString() }
          : m
      )
    );
  };

  // CRUD Bahan
  const addBahan = (item) => {
    const newId = bahan.length > 0 ? Math.max(...bahan.map((b) => b.id)) + 1 : 1;
    const newItem = {
      id: newId,
      ...item,
      jumlah: Number(item.jumlah),
      batas_minimum: Number(item.batas_minimum),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setBahan((prev) => [newItem, ...prev]);
    return newItem;
  };

  const updateBahan = (id, updatedData) => {
    setBahan((prev) =>
      prev.map((b) =>
        b.id === id
          ? {
              ...b,
              ...updatedData,
              jumlah: Number(updatedData.jumlah ?? b.jumlah),
              batas_minimum: Number(updatedData.batas_minimum ?? b.batas_minimum),
              updated_at: new Date().toISOString(),
            }
          : b
      )
    );
  };

  const adjustBahanStok = (id, delta) => {
    setBahan((prev) =>
      prev.map((b) => {
        if (b.id === id) {
          const newQty = Math.max(0, Number((Number(b.jumlah) + Number(delta)).toFixed(2)));
          return {
            ...b,
            jumlah: newQty,
            updated_at: new Date().toISOString(),
          };
        }
        return b;
      })
    );
  };

  const deleteBahan = (id) => {
    setBahan((prev) => prev.filter((b) => b.id !== id));
  };

  // CRUD Pesanan
  const addPesanan = (orderData) => {
    const newId = pesanan.length > 0 ? Math.max(...pesanan.map((p) => p.id)) + 1 : 101;
    const newOrder = {
      id: newId,
      nama_pelanggan: orderData.nama_pelanggan?.trim() || 'Pelanggan Walk-in',
      total_harga: Number(orderData.total_harga),
      status: orderData.status || 'Diproses',
      items: orderData.items || [],
      created_at: new Date().toISOString(),
    };
    setPesanan((prev) => [newOrder, ...prev]);
    return newOrder;
  };

  const updatePesananStatus = (id, newStatus) => {
    setPesanan((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
    );
  };

  const deletePesanan = (id) => {
    setPesanan((prev) => prev.filter((p) => p.id !== id));
  };

  // CRUD Pemasukan Manual
  const addPemasukanManual = (data) => {
    const newId = pemasukanManual.length > 0 ? Math.max(...pemasukanManual.map((m) => m.id)) + 1 : 901;
    const newItem = {
      id: newId,
      tanggal: data.tanggal || toISODate(new Date()),
      sumber: 'Lainnya',
      keterangan: data.keterangan || 'Pemasukan Lainnya',
      jumlah: Number(data.jumlah),
      pesanan_id: null,
      created_at: new Date().toISOString(),
    };
    setPemasukanManual((prev) => [newItem, ...prev]);
    return newItem;
  };

  const deletePemasukan = (id) => {
    // Only manual items can be directly deleted from here.
    setPemasukanManual((prev) => prev.filter((m) => m.id !== id && `penjualan-${m.id}` !== id));
  };

  // CRUD Pengeluaran
  const addPengeluaran = (data) => {
    const newId = pengeluaran.length > 0 ? Math.max(...pengeluaran.map((p) => p.id)) + 1 : 1;
    const newItem = {
      id: newId,
      tanggal: data.tanggal || toISODate(new Date()),
      kategori: data.kategori || 'Bahan Baku',
      keterangan: data.keterangan || '',
      jumlah: Number(data.jumlah),
      created_at: new Date().toISOString(),
    };
    setPengeluaran((prev) => [newItem, ...prev]);
    return newItem;
  };

  const updatePengeluaran = (id, updatedData) => {
    setPengeluaran((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, ...updatedData, jumlah: Number(updatedData.jumlah ?? p.jumlah) }
          : p
      )
    );
  };

  const deletePengeluaran = (id) => {
    setPengeluaran((prev) => prev.filter((p) => p.id !== id));
  };

  // Reset to initial seed
  const resetToSeed = () => {
    setMenu(initialMenu);
    setBahan(initialBahan);
    setPesanan(initialPesanan);
    setPengeluaran(initialPengeluaran);
    setPemasukanManual(initialPemasukanManual);
    localStorage.removeItem('family_kupi_menu');
    localStorage.removeItem('family_kupi_bahan');
    localStorage.removeItem('family_kupi_pesanan');
    localStorage.removeItem('family_kupi_pengeluaran');
    localStorage.removeItem('family_kupi_pemasukan_manual');
  };

  return (
    <StoreContext.Provider
      value={{
        menu,
        bahan,
        pesanan,
        pengeluaran,
        pemasukanManual,
        pemasukan,
        stokAlertCount,
        // Methods
        addMenu,
        updateMenu,
        deleteMenu,
        toggleMenuStatus,
        addBahan,
        updateBahan,
        adjustBahanStok,
        deleteBahan,
        addPesanan,
        updatePesananStatus,
        deletePesanan,
        addPemasukanManual,
        deletePemasukan,
        addPengeluaran,
        updatePengeluaran,
        deletePengeluaran,
        resetToSeed,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => useContext(StoreContext);
