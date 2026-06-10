# 🧪 PlantSwap Subscription System - Testing Guide

## Quick Start Testing

### 1. **Backend Setup** ✅ Already Done
```bash
cd backend
python manage.py migrate
python manage.py create_subscription_tiers
python manage.py runserver
```

### 2. **Frontend Setup** ⚠️ Still Needed
```bash
cd frontend/client
npm install
npm run dev
```

---

## 📋 Test Scenarios

### **Scenario 1: User Registration & Auto Free Tier**
1. Go to `/register` and create a new account
2. Login successfully
3. Go to `/subscriptions`
4. **Expected:** See "Free" tier as "Current Plan"
5. **Expected:** Commission rate = 5%, No bonus points

---

### **Scenario 2: Subscribe to Premium Tier**
1. Login as a user
2. Navigate to `/subscriptions`
3. Click "Subscribe Now" on ₱99 Plantito tier
4. **Expected:** Success message
5. **Expected:** Tier updates to Plantito
6. **Expected:** Commission rate changes to 3%

---

### **Scenario 3: Claim Monthly Bonus**
1. Subscribe to Plantito (or higher)
2. On `/subscriptions` premium card, click "Claim +250 Points"
3. **Expected:** Success message "Successfully claimed 250 bonus points!"
4. **Expected:** Button disables (already claimed this month)
5. Go to `/dashboard` → **Expected:** Points balance increased by 250

---

### **Scenario 4: Commission Rate Verification**
1. Create two accounts: 
   - Account A: Free tier (5%)
   - Account B: Plantito tier (3%)
2. Account A sells plant for ₱1,000 → Admin gets ₱50
3. Account B sells plant for ₱1,000 → Admin gets ₱30
4. As admin, go to `/admin/analytics`
   - **Expected:** See breakdown of commissions by tier
   - **Expected:** Total = ₱80

---

### **Scenario 5: Leaderboard Ranking**
1. Create multiple accounts and complete trades/sales
2. Navigate to `/leaderboard`
3. **Expected:** Users ranked by:
   - Points (highest first)
   - Completed trades (secondary sort)
4. **Expected:** Top 3 shown in podium format

---

### **Scenario 6: Admin Analytics**
1. Login as admin account
2. Go to `/admin/analytics`
3. **Expected:** See:
   - Total monthly revenue
   - Active subscribers count
   - Revenue breakdown by tier
   - Commission stats (trades vs sales)
   - Recent subscription changes table

---

### **Scenario 7: Featured Listing**
1. Subscribe to Plantito or Master tier
2. List a plant
3. Go to `/dashboard` and find a way to feature it (button on plant card)
4. **Expected:** Plant appears in "Featured Plants" section
5. **Expected:** Featured duration shown (3 or 7 days based on tier)

---

## 🐛 Debugging Commands

### Check All Subscriptions in Database
```bash
python manage.py shell
>>> from api.models import Subscription, SubscriptionTier, CustomUser
>>> Subscription.objects.all()
>>> SubscriptionTier.objects.all()
```

### Check Commission Records
```bash
python manage.py shell
>>> from api.models import AdminCommission
>>> AdminCommission.objects.all()
>>> AdminCommission.objects.aggregate(Sum('amount'))
```

### Reset User to Free Tier
```bash
python manage.py shell
>>> from api.models import CustomUser, Subscription, SubscriptionTier
>>> user = CustomUser.objects.get(username='testuser')
>>> free_tier = SubscriptionTier.objects.get(tier='free')
>>> sub = user.subscription
>>> sub.tier = free_tier
>>> sub.save()
```

---

## ⚡ API Testing with cURL

### Get All Subscription Tiers
```bash
curl http://localhost:8000/api/subscriptions/tiers/
```

### Get Current User Subscription
```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/subscriptions/current/
```

### Subscribe to a Tier (ID = 2 for Plantito)
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"tier_id": 2}' \
  http://localhost:8000/api/subscriptions/subscribe/
```

### Claim Monthly Bonus
```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:8000/api/subscriptions/claim-bonus/
```

### Get Leaderboard
```bash
curl http://localhost:8000/api/leaderboard/?limit=10
```

### Admin Commissions
```bash
curl -H "Authorization: Bearer ADMIN_TOKEN" \
  http://localhost:8000/api/admin/commissions/
```

---

## ✅ Acceptance Criteria

- [ ] Users can view subscription tiers
- [ ] Users can subscribe to any tier
- [ ] Commission rates apply correctly to sales
- [ ] Monthly bonuses can be claimed (once per month)
- [ ] Leaderboard displays users ranked by points
- [ ] Admin can see revenue breakdown
- [ ] Featured listings display correctly
- [ ] All tier features (listings, insurance, etc.) work as designed
- [ ] Subscription changes logged for audit trail

---

## 📊 Sample Test Data

### Create Test User via Admin Panel
```bash
python manage.py createsuperuser
# username: admin
# email: admin@test.com
# password: admin123
```

### Quick Script to Create Test Users
```python
# In Django shell (python manage.py shell)
from api.models import CustomUser, SubscriptionTier, Subscription

# Create users
users = []
for i in range(5):
    user = CustomUser.objects.create_user(
        username=f'user{i}',
        email=f'user{i}@test.com',
        password='testpass123'
    )
    user.points = (i+1) * 200  # Varies points
    user.save()
    users.append(user)

# Assign different tiers
tiers = SubscriptionTier.objects.all()
for user, tier in zip(users, tiers):
    sub = Subscription.objects.create(user=user, tier=tier, status='active')
    user.current_subscription_tier = tier.tier
    user.save()

print("Created 5 test users with different tiers!")
```

---

## 🎯 Common Issues & Solutions

### Issue: "Subscription not found"
**Solution:** 
```python
# Run in Django shell
from api.models import Subscription, SubscriptionTier, CustomUser
user = CustomUser.objects.get(username='your_user')
free_tier = SubscriptionTier.objects.get(tier='free')
Subscription.objects.get_or_create(user=user, defaults={'tier': free_tier})
```

### Issue: Frontend shows "Failed to load subscription data"
**Solution:**
- Check browser console for exact error
- Verify backend is running: `curl http://localhost:8000/api/subscriptions/tiers/`
- Check CORS settings in backend if API doesn't respond
- Verify token is valid: Check Authorization header

### Issue: Commission not being applied
**Solution:**
- Verify user subscription is active: `/subscriptions/current/`
- Check sale was marked as "completed"
- Verify commission was recorded: Admin `/admin/commissions/`

---

## 📱 Manual Testing Workflow

**1. Register Phase (5 mins)**
- Create 2 test accounts (user1, user2)
- Verify both get Free tier automatically
- Check dashboard shows 0 commission discount

**2. Subscription Phase (5 mins)**
- user1 stays Free
- user2 subscribes to Plantito
- Verify tier updates on both accounts

**3. Trading Phase (10 mins)**
- user1 lists plant A for ₱500
- user2 buys plant A
- Mark trade as "completed"
- user2 earns 50 points + ₱2.50 bonus (claimed)
- **Verify:** user1 paid ₱25 commission, user2 paid ₱15 commission

**4. Verification Phase (5 mins)**
- Check `/admin/analytics` → See ₱40 total commission
- Check leaderboard → user2 ranked higher (more points)
- Check `/admin/commissions/` → See breakdown

---

## 🎓 Success Criteria

✅ All subscription features work  
✅ Commission rates apply correctly  
✅ Monthly bonuses claimable  
✅ Leaderboard displays properly  
✅ Admin analytics show accurate data  
✅ No console errors  
✅ Responsive on mobile  

---

**Ready to test? Start with Scenario 1! 🚀**
