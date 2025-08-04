<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;

class Order extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'order_number',
        'custom_order_id',
        'total_amount',
        'status',
        'payment_status',
        'transfer_status',
        'payment_method',
        'item_count',
        'shipping_cost',
        'shipping_address',
        'items',
    ];

    protected $casts = [
        'total_amount' => 'decimal:2',
        'shipping_cost' => 'decimal:2',
        'shipping_address' => 'array',
    ];

    const STATUS_PENDING = 'pending';
    const STATUS_PROCESSING = 'processing';
    const STATUS_SHIPPED = 'shipped';
    const STATUS_DELIVERED = 'delivered';
    const STATUS_CANCELLED = 'cancelled';

    const PAYMENT_PENDING = 'pending';
    const PAYMENT_WAITING_VALIDATION = 'waiting_validation';
    const PAYMENT_PAID = 'paid';
    const PAYMENT_UNSUCCESSFUL = 'unsuccessful';
    const PAYMENT_FAILED = 'failed';
    const PAYMENT_REFUNDED = 'refunded';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function getRouteKeyName()
    {
        return 'order_number';
    }

    public function calculateTotal(): void
    {
        $subtotal = collect($this->items)->sum(function ($item) {
            return $item['quantity'] * $item['price'];
        });

        $this->update([
            'total_amount' => $subtotal + $this->shipping_cost
        ]);
    }

    public function markAsPaid(): void
    {
        $this->update([
            'payment_status' => self::PAYMENT_PAID,
            'status' => self::STATUS_PROCESSING
        ]);
    }

    public function markAsShipped(): void
    {
        $this->update(['status' => self::STATUS_SHIPPED]);
    }

    public function markAsDelivered(): void
    {
        $this->update(['status' => self::STATUS_DELIVERED]);
    }

    public function cancel(): void
    {
        if ($this->status !== self::STATUS_DELIVERED) {
            $this->update(['status' => self::STATUS_CANCELLED]);

            // Restore stock
            foreach ($this->items as $item) {
                $product = Product::find($item['product_id']);
                if ($product) {
                    $product->increaseStock($item['quantity']);
                }
            }
        }
    }

    public static function generateOrderNumber(): string
    {
        return 'ORD-' . date('Ymd') . '-' . strtoupper(uniqid());
    }

    public static function generateCustomOrderId(): string
    {
        return str_pad(random_int(0, 9999), 4, '0', STR_PAD_LEFT);
    }
}