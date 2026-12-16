import csv
import io
import json
from datetime import datetime

from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle


def detections_to_csv(detections: list) -> str:
    buf = io.StringIO()
    fields = ["id", "object_type", "confidence", "latitude", "longitude",
              "estimated_size", "hazard_score", "priority", "created_at"]
    writer = csv.DictWriter(buf, fieldnames=fields, extrasaction="ignore")
    writer.writeheader()
    for d in detections:
        row = {f: getattr(d, f) for f in fields}
        writer.writerow(row)
    return buf.getvalue()


def detections_to_json(detections: list) -> str:
    out = []
    for d in detections:
        out.append({
            "id": d.id,
            "object_type": d.object_type.value if hasattr(d.object_type, "value") else d.object_type,
            "confidence": d.confidence,
            "latitude": d.latitude,
            "longitude": d.longitude,
            "estimated_size": d.estimated_size,
            "hazard_score": d.hazard_score,
            "priority": d.priority.value if hasattr(d.priority, "value") else d.priority,
            "created_at": d.created_at.isoformat(),
        })
    return json.dumps({"generated_at": datetime.utcnow().isoformat(), "detections": out}, indent=2)


def generate_pdf_report(survey_name: str, detections: list) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, topMargin=20 * mm, bottomMargin=20 * mm)
    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "ATitle", parent=styles["Title"], textColor=colors.HexColor("#0D1B2A"),
        fontSize=20, spaceAfter=4,
    )
    sub_style = ParagraphStyle(
        "ASub", parent=styles["Normal"], textColor=colors.HexColor("#4A5A6A"), fontSize=10,
    )

    elements = [
        Paragraph("ATLANTIS — Marine Debris Intelligence Report", title_style),
        Paragraph(f"Survey: {survey_name}", sub_style),
        Paragraph(f"Generated: {datetime.utcnow().strftime('%d %b %Y, %H:%M UTC')}", sub_style),
        Spacer(1, 10 * mm),
    ]

    high = sum(1 for d in detections if str(d.priority).endswith("high"))
    total = len(detections)
    avg_conf = (sum(d.confidence for d in detections) / total) if total else 0

    stats_data = [
        ["Total Detections", str(total)],
        ["High Priority Objects", str(high)],
        ["Average Confidence", f"{avg_conf:.1%}"],
    ]
    stats_table = Table(stats_data, colWidths=[80 * mm, 80 * mm])
    stats_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#EFF3F7")),
        ("TEXTCOLOR", (0, 0), (-1, -1), colors.HexColor("#0D1B2A")),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#D5DEE6")),
        ("FONTSIZE", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    elements.append(stats_table)
    elements.append(Spacer(1, 10 * mm))

    header = ["Type", "Confidence", "Lat", "Lng", "Size (m)", "Hazard", "Priority"]
    table_data = [header]
    for d in detections[:60]:
        obj_type = d.object_type.value if hasattr(d.object_type, "value") else d.object_type
        priority = d.priority.value if hasattr(d.priority, "value") else d.priority
        table_data.append([
            obj_type.replace("_", " ").title(),
            f"{d.confidence:.0%}",
            f"{d.latitude:.4f}",
            f"{d.longitude:.4f}",
            f"{d.estimated_size:.1f}",
            f"{d.hazard_score:.0f}",
            priority.upper(),
        ])

    detail_table = Table(table_data, repeatRows=1)
    detail_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#0D1B2A")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTSIZE", (0, 0), (-1, -1), 8),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D5DEE6")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F7FAFC")]),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    elements.append(detail_table)

    doc.build(elements)
    return buf.getvalue()
