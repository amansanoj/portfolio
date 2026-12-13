# Sadu Studio

Sadu Studio is a Falak.me demo for designing and commissioning Al Sadu-inspired textiles. It has an interactive textile designer and a sample order workflow in Arabic and English.

## From design to commission

A customer can preview a textile, change its pattern or yarn colors and send a saved design to a weaver for review. The app records a revision of the design with the request. When a weaver accepts, checkout uses that design and the quoted price. The customer can choose pickup or delivery.

Flask serves the interface and order endpoints, and a SQLite database keeps the design and order state. The weaver’s view takes the order through making and finishing. At the end, the demo creates a textile passport that can be opened from a QR code.

Payments, handover and maker earnings are simulated. The project uses sample weaver profiles and demo prices.
