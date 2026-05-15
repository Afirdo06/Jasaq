<?php

// app/Http/Controllers/Public/ServiceController.php
namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\Category;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(Request $request) {
        $query = Service::query()->where('status', 'active');

        if ($request->filled('category')) {
            $query->whereHas('category', function($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        if ($request->filled('search')) {
            $query->where('title', 'like', '%' . $request->search . '%')
                  ->orWhere('tags', 'like', '%' . $request->search . '%');
        }

        $services = $query->with(['category', 'user'])->paginate(12);
        $categories = Category::where('is_active', true)->get();

        return view('public.services.index', compact('services', 'categories'));
    }

    public function show($slug) {
        $service = Service::where('slug', $slug)
            ->with(['user', 'category', 'reviews.buyer'])
            ->firstOrFail();

        return view('public.services.show', compact('service'));
    }
}

// routes/web.php
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Public\ServiceController;
use App\Http\Controllers\Buyer\DashboardController as BuyerDashboard;
use App\Http\Controllers\Seller\DashboardController as SellerDashboard;
use App\Http\Controllers\Admin\DashboardController as AdminDashboard;

Route::get('/', [App\Http\Controllers\Public\HomeController::class, 'index'])->name('home');
Route::get('/services', [ServiceController::class, 'index'])->name('services.index');
Route::get('/services/{slug}', [ServiceController::class, 'show'])->name('services.show');

Route::middleware(['auth', 'isBuyer'])->prefix('buyer')->group(function() {
    Route::get('/dashboard', [BuyerDashboard::class, 'index'])->name('buyer.dashboard');
    Route::get('/orders', [App\Http\Controllers\Buyer\OrderController::class, 'index'])->name('buyer.orders.index');
});

Route::middleware(['auth', 'isSeller'])->prefix('seller')->group(function() {
    Route::get('/dashboard', [SellerDashboard::class, 'index'])->name('seller.dashboard');
    Route::get('/services', [App\Http\Controllers\Seller\ServiceController::class, 'index'])->name('seller.services.index');
});

Route::middleware(['auth', 'isAdmin'])->prefix('admin')->group(function() {
    Route::get('/dashboard', [AdminDashboard::class, 'index'])->name('admin.dashboard');
});
