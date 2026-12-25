import { describe, it, expect, vi } from 'vitest';
import { NextRequest } from 'next/server';

const { mockReturn, mockOrder, mockStaffUser } = vi.hoisted(() => {
  const r = {
    id: 'ret-001',
    orderId: 'ord-101',
    orderNumber: 'TT-2026-001',
    customerName: 'Fatima Zahra',
    customerPhone: '03001234567',
    reason: 'Fabric Defect / Misprint',
    returnType: 'EXCHANGE',
    status: 'PENDING',
    refundAmount: 0,
  };
  const o = {
    id: 'ord-101',
    orderNumber: 'TT-2026-001',
    guestPhone: '03001234567',
    guestEmail: 'fatima@gmail.com',
    total: 12500,
  };
  const u = {
    id: 'usr-admin-1',
    name: 'Warehouse Manager',
    email: 'staff@tauheedtextile.com',
    role: 'FULFILLMENT_STAFF',
  };
  return { mockReturn: r, mockOrder: o, mockStaffUser: u };
});

vi.mock('@/lib/requireAdmin', async () => {
  const actual = await vi.importActual<any>('@/lib/requireAdmin');
  return {
    ...actual,
    requireAdmin: vi.fn().mockResolvedValue({
      ok: true,
      session: { id: 'admin-1', role: 'Super Admin', name: 'Executive' },
      response: null,
    }),
    requireSuperAdmin: vi.fn().mockResolvedValue({
      ok: true,
      session: { id: 'admin-1', role: 'Super Admin', name: 'Executive' },
      response: null,
    }),
    requireFulfillmentStaff: vi.fn().mockResolvedValue({
      ok: true,
      session: { id: 'admin-1', role: 'Super Admin', name: 'Executive' },
      response: null,
    }),
  };
});

vi.mock('@/lib/prisma', () => ({
  prisma: {
    order: {
      findUnique: vi.fn().mockResolvedValue(mockOrder),
    },
    returnRequest: {
      findMany: vi.fn().mockResolvedValue([mockReturn]),
      create: vi.fn().mockResolvedValue(mockReturn),
      update: vi.fn().mockResolvedValue({ ...mockReturn, status: 'APPROVED' }),
    },
    user: {
      findMany: vi.fn().mockResolvedValue([mockStaffUser]),
      update: vi.fn().mockResolvedValue({ ...mockStaffUser, role: 'SUPER_ADMIN' }),
    },
  },
}));

import { GET as getReturns, POST as createReturn, PATCH as updateReturn } from '../src/app/api/admin/returns/route';
import { GET as getStaff, PATCH as updateStaff } from '../src/app/api/admin/staff/route';
import { PATCH as updateCustomerTag } from '../src/app/api/admin/customers/tag/route';

describe('Advanced Admin ERP Modules API Endpoints', () => {
  it('should fetch RMA return claims list via GET /api/admin/returns', async () => {
    const req = new NextRequest('http://localhost:3000/api/admin/returns?status=ALL');
    const res = await getReturns(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.returns).toHaveLength(1);
    expect(json.returns[0].orderNumber).toBe('TT-2026-001');
  });

  it('should create an RMA return claim via POST /api/admin/returns', async () => {
    const payload = {
      orderNumber: 'TT-2026-001',
      customerName: 'Fatima Zahra',
      customerPhone: '03001234567',
      reason: 'Fabric Defect / Misprint',
      returnType: 'EXCHANGE',
      refundAmount: 0,
    };

    const req = new NextRequest('http://localhost:3000/api/admin/returns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const res = await createReturn(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.returnRequest).toBeDefined();
  });

  it('should update return claim status via PATCH /api/admin/returns', async () => {
    const payload = {
      id: 'ret-001',
      status: 'APPROVED',
      adminNotes: 'Courier reverse pickup arranged via CallCourier',
    };

    const req = new NextRequest('http://localhost:3000/api/admin/returns', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const res = await updateReturn(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.returnRequest.status).toBe('APPROVED');
  });

  it('should query staff tiers via GET /api/admin/staff', async () => {
    const req = new NextRequest('http://localhost:3000/api/admin/staff');
    const res = await getStaff(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
    expect(json.availableTiers.length).toBeGreaterThan(0);
  });

  it('should update customer COD fraud tags via PATCH /api/admin/customers/tag', async () => {
    const payload = {
      userId: 'usr-101',
      tags: 'COD_BLACKLIST',
    };

    const req = new NextRequest('http://localhost:3000/api/admin/customers/tag', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const res = await updateCustomerTag(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.success).toBe(true);
  });
});
