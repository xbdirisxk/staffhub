# Gate approval

Feature F8. Source: AI spec §6.4.

1. The profile calls `evaluateGate(worker, gate)` on the server.
2. If `missing` is not empty, the approve button is locked and **Why blocked?** lists each item, who must act (office, applicant, referee, DBS) and a link.
3. When everything is met, any role with `gate.approve` approves, adding comments, restrictions and (Gate 2) services.
4. The server runs `evaluateGate` again inside the same transaction; if anything is missing it refuses. There is no override.
5. Insert `gate_approval` (approver, role, branch, time); audit `GATE_APPROVED`. Gate 2 also marks stage 15 complete.
6. Compliance status changes on the next read.

Open: OQ-01 (Gate 1 list), OQ-02 (Adult First), OQ-03 (separation of duties), G10 (services), G11 (revoke).
