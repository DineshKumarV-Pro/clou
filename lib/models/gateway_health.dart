/// Typed model for the CLOU `/api/health` gateway response.
class GatewayHealth {
  const GatewayHealth({
    required this.success,
    required this.message,
    required this.timestamp,
  });

  final bool success;
  final String message;
  final DateTime? timestamp;

  factory GatewayHealth.fromJson(Map<String, dynamic> json) {
    final rawTimestamp = json['timestamp']?.toString();
    return GatewayHealth(
      success: json['success'] == true,
      message: json['message']?.toString() ?? '',
      timestamp: rawTimestamp != null ? DateTime.tryParse(rawTimestamp) : null,
    );
  }
}
