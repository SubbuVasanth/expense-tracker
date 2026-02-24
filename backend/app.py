import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from models import db, Transaction
from datetime import datetime, timedelta
from dateutil.parser import parse

app = Flask(__name__)
# Enable CORS for frontend running on localhost:5173 (Vite default)
CORS(app, resources={r"/api/*": {"origins": "*"}})

# Configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'expense_tracker.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db.init_app(app)

# Initialize database
with app.app_context():
    db.create_all()

@app.route('/api/transactions', methods=['GET'])
def get_transactions():
    transactions = Transaction.query.order_by(Transaction.date.desc()).all()
    return jsonify([t.to_dict() for t in transactions])

@app.route('/api/transactions', methods=['POST'])
def add_transaction():
    data = request.json
    try:
        if not data or not all(k in data for k in ('type', 'amount', 'category')):
            return jsonify({'error': 'Missing required fields'}), 400
            
        date_obj = parse(data['date']) if 'date' in data else datetime.utcnow()
        
        new_transaction = Transaction(
            type=data['type'],
            amount=float(data['amount']),
            category=data['category'],
            date=date_obj,
            description=data.get('description', '')
        )
        
        db.session.add(new_transaction)
        db.session.commit()
        
        return jsonify(new_transaction.to_dict()), 201
    except Exception as e:
        db.session.rollback()
        return jsonify({'error': str(e)}), 400

@app.route('/api/transactions/<int:id>', methods=['DELETE'])
def delete_transaction(id):
    transaction = Transaction.query.get_or_404(id)
    db.session.delete(transaction)
    db.session.commit()
    return jsonify({'message': 'Transaction deleted'})

@app.route('/api/summary', methods=['GET'])
def get_summary():
    transactions = Transaction.query.all()
    
    total_income = sum(t.amount for t in transactions if t.type == 'income')
    total_expense = sum(t.amount for t in transactions if t.type == 'expense')
    balance = total_income - total_expense
    
    # Category breakdown (expenses)
    category_summary = {}
    for t in transactions:
        if t.type == 'expense':
            category_summary[t.category] = category_summary.get(t.category, 0) + t.amount
            
    # Format for recharts pie chart
    category_data = [{'name': cat, 'value': amount} for cat, amount in category_summary.items()]
    
    # Time series data (last 30 days)
    # Simple grouping by date (ignoring time)
    time_series = {}
    for t in transactions:
        date_str = t.date.strftime('%Y-%m-%d')
        if date_str not in time_series:
            time_series[date_str] = {'date': date_str, 'income': 0, 'expense': 0}
        time_series[date_str][t.type] += t.amount
        
    # Sort time series by date
    monthly_data = list(time_series.values())
    monthly_data.sort(key=lambda x: x['date'])
    
    return jsonify({
        'totalIncome': total_income,
        'totalExpense': total_expense,
        'balance': balance,
        'categoryData': category_data,
        'monthlyData': monthly_data
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)
