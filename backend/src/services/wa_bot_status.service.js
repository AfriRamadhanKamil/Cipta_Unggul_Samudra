const defaultWaGatewayAdapter = {
  async getStatus() {
    return {
      connection_status: 'DISCONNECTED',
      qr_code: null,
      updated_at: new Date().toISOString(),
    };
  },
  async requestNewSession() {
    return {
      connection_status: 'CONNECTING',
      qr_code: null,
      updated_at: new Date().toISOString(),
    };
  },
};

function createWaBotStatusService({ waGatewayAdapter = defaultWaGatewayAdapter } = {}) {
  return {
    getStatus: () => waGatewayAdapter.getStatus(),
    requestNewSession: () => waGatewayAdapter.requestNewSession(),
  };
}

module.exports = {
  createWaBotStatusService,
  waBotStatusService: createWaBotStatusService(),
};
