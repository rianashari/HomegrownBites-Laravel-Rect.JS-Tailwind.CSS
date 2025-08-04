<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\UserAddress;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

use Illuminate\Foundation\Auth\Access\AuthorizesRequests;


class UserAddressController extends Controller
{
    use AuthorizesRequests;

    public function index()
    {
        return Auth::user()->addresses;
    }

    public function store(Request $request)
    {
        $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'state' => 'required|string|max:255',
            'postal_code' => 'required|string|max:20',
        ]);

        $address = Auth::user()->addresses()->create($request->all());

        return response()->json(['message' => 'Address created successfully.'], 201);
    }

    public function show(UserAddress $address)
    {
        $this->authorize('view', $address);
        return $address;
    }

    public function update(Request $request, UserAddress $address)
    {
        Log::info('Update address request received for address ID: ' . $address->id);
        Log::info('Authenticated user ID: ' . Auth::id());
        Log::info('Address user ID: ' . $address->user_id);

        $this->authorize('update', $address);

        Log::info('Authorization successful.');

        $request->validate([
            'name' => 'required|string|max:255',
            'address' => 'required|string|max:255',
            'city' => 'required|string|max:255',
            'state' => 'required|string|max:255',
            'postal_code' => 'required|string|max:20',
        ]);

        $updated = $address->update($request->all());

        Log::info('Address update result: ' . ($updated ? 'Success' : 'Failure'));

        return response()->json(['message' => 'Address updated successfully.']);
    }

    public function destroy(UserAddress $address)
    {
        Log::info('Delete address request received for address ID: ' . $address->id);
        Log::info('Authenticated user ID: ' . Auth::id());
        Log::info('Address user ID: ' . $address->user_id);

        $this->authorize('delete', $address);

        Log::info('Authorization successful.');

        $deleted = $address->delete();

        Log::info('Address delete result: ' . ($deleted ? 'Success' : 'Failure'));

        return response()->json(null, 204);
    }
}